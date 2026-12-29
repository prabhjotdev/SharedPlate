#!/usr/bin/env node
// One gate for humans, agents and hooks: lint, types and unit tests (in parallel).
// Prints only failures plus a one-line summary, to keep agent context small.
// Usage: node scripts/check.mjs            (all steps)
//        node scripts/check.mjs --rules    (also run security-rule tests; needs Java)
import { spawn } from 'node:child_process';

const steps = [
  ['lint', 'npx', ['eslint', '.', '--max-warnings=0', '--pass-on-unpruned-suppressions']],
  ['types', 'npx', ['tsc', '-b', '--pretty', 'false']],
  ['unit', 'npx', ['vitest', 'run', '--reporter=dot', '--silent=passed-only']],
];
if (process.argv.includes('--rules')) steps.push(['rules', 'npm', ['run', 'test:rules', '--silent']]);

const run = ([name, cmd, args]) =>
  new Promise((resolve) => {
    let out = '';
    const p = spawn(cmd, args, { env: { ...process.env, FORCE_COLOR: '0' } });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => resolve({ name, ok: false, out: e.message }));
    p.on('close', (code) => resolve({ name, ok: code === 0, out }));
  });

const results = await Promise.all(steps.map(run));
for (const { name, ok, out } of results) {
  if (!ok) console.log(`\n── ${name} failed ──\n${out.trim().split('\n').slice(-60).join('\n')}`);
}
console.log(`check: ${results.map((r) => `${r.name} ${r.ok ? '✓' : '✗'}`).join(' · ')}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
