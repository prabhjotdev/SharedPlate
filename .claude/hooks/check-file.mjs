#!/usr/bin/env node
// PostToolUse(Edit|Write) hook: auto-fix lint on the edited TS/JS file and
// report only remaining errors (exit 2 feeds them back to Claude). Silent when clean.
import { spawnSync } from 'node:child_process';
import { dirname, relative } from 'node:path';
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let file = '';
  try {
    file = JSON.parse(raw)?.tool_input?.file_path ?? '';
  } catch {
    process.exit(0);
  }
  if (!/\.(ts|tsx|mjs|js)$/.test(file) || /node_modules|\/dist\/|\.pipeline\//.test(file)) process.exit(0);
  // Files outside this project (scratch files, other repos) are not ours to lint.
  const project = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  if (relative(project, file).startsWith('..')) process.exit(0);
  // Run from the file's own checkout, so agents in a worktree use that worktree's config.
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: dirname(file), encoding: 'utf8' });
  const cwd = top.status === 0 ? top.stdout.trim() : project;
  const r = spawnSync('npx', ['eslint', '--fix', '--max-warnings=0', '--pass-on-unpruned-suppressions', file], { cwd, encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(`Lint errors in ${file}:\n${`${r.stdout}${r.stderr}`.trim().split('\n').slice(-25).join('\n')}`);
    process.exit(2);
  }
  process.exit(0);
});
