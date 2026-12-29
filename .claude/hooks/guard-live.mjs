#!/usr/bin/env node
// PreToolUse(Bash) guard: blocks anything that could touch the LIVE Firebase
// project, production secrets or the main branch (merging to main deploys).
// Agents work on the demo emulator only. Exit 2 = block, with the reason shown to Claude.
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let cmd = '';
  try {
    cmd = JSON.parse(raw)?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }
  // Heredoc text written to a file or commit message is prose, not commands.
  // Keep it only when the line that opens it runs an interpreter.
  cmd = cmd.replace(/^(.*)<<-?\s*(['"]?)(\w+)\2(.*)\n[\s\S]*?^\s*\3\b/gm, (all, before, _q, _tag, after) =>
    /(^|[\s;&|(/])(ba|z|da)?sh\b|\b(node|python3?|eval|xargs)\b/.test(`${before} ${after}`) ? all : `${before}${after}`,
  );
  const rules = [
    [/\bfirebase\b[^\n|;&]*\sdeploy\b/, 'Hosting deploys from GitHub Actions after the user merges; the user deploys rules. Never an agent.'],
    [/\bfirebase\b[^\n|;&]*\s(login|use|init|projects:|apps:sdkconfig|firestore:|auth:)/, 'Agents never log in to, select or query a real Firebase project.'],
    [/\bfirebase\b[^\n|;&]*\s(--project[= ]|-P\s*)(?!demo-)/, 'Only the demo-sharedplate emulator project is allowed.'],
    [/\bfirebase\s+emulators:(?![^\n|;&]*(--project[= ]|-P\s*)demo-)/, 'Pass --project demo-sharedplate, or use npm run emu / npm run test:rules.'],
    [/\bnpm\s+(run|run-script)\s+seed(?![\w:-])|\bnode\s[^\n|;&]*seedLibrary/, 'This wipes and rewrites the LIVE recipe library. For the emulator use npm run seed:emu.'],
    [/(^|[\s;&|(])(gcloud|gsutil)\s/, 'Google Cloud CLIs are off-limits in this repo.'],
    [/(^|[\s;&|(])(cat|less|more|head|tail|cp|mv|source|\.|grep|rg|sed|awk)\s(?:[^\n|;&]*[\s"'/=])?\.env(?!\.example)\b/, 'Production env files are off-limits.'],
    [/GOOGLE_APPLICATION_CREDENTIALS|serviceAccount\w*\.json/i, 'Service-account credentials are off-limits.'],
    [/\bgh\s+pr\s+merge\b|\bgh\s+api\b[^\n]*\/pulls\/\d+\/(merge|ccr\/auto_merge)\b/, 'The user merges. A merge to main deploys the live site.'],
    [/\bgit\b[^\n|;&]*\spush\b[^\n|;&]*\s(--force\S*|-\w*f\w*|\+\S+)(\s|$)/, 'Never force-push.'],
    [/\bgit\b[^\n|;&]*\spush\b[^\n|;&]*[\s:/]main(\s|$)/, 'Pushing to main deploys the live site. Push a feature branch and open a PR.'],
  ];
  for (const [re, why] of rules) {
    if (re.test(cmd)) {
      console.error(`Blocked by guard-live: ${why}`);
      process.exit(2);
    }
  }
  process.exit(0);
});
