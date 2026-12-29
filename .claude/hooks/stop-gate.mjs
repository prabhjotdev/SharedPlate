#!/usr/bin/env node
// Stop/SubagentStop hook: if code changed, `npm run check` must pass before the
// agent finishes. Exit 2 sends the failure back so it keeps working. Skips when
// nothing relevant changed, and never blocks twice in a row (stop_hook_active).
import { spawnSync } from 'node:child_process';
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw);
  } catch {
    /* no input */
  }
  if (input.stop_hook_active) process.exit(0);
  // Check the checkout the agent worked in: the project, or its worktree.
  const project = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const from = input.cwd?.startsWith(project) ? input.cwd : project;
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: from, encoding: 'utf8' });
  const cwd = top.status === 0 ? top.stdout.trim() : project;
  const status = spawnSync('git', ['status', '--porcelain'], { cwd, encoding: 'utf8' }).stdout ?? '';
  const relevant = status.split('\n').some((l) => /\s(src|scripts|firestore-tests)\/|firestore\.rules|\.(ts|tsx)$/.test(l));
  if (!relevant) process.exit(0);
  const r = spawnSync('node', ['scripts/check.mjs'], { cwd, encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(`Gate failed — fix before finishing:\n${`${r.stdout}${r.stderr}`.trim().split('\n').slice(-40).join('\n')}`);
    process.exit(2);
  }
  process.exit(0);
});
