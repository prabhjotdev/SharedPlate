---
name: ship-lite
description: Default lighter SharedPlate pipeline (architect, one developer, QA, reviewer, reporter) for small and medium changes. Use when the user says /ship-lite or asks for a small change.
disable-model-invocation: true
---
# /ship-lite $ARGUMENTS

Lead orchestrates on branch `feat/<slug>` (or the branch this session was told to use); clear `.pipeline/` first.

1. `architect` writes ONE combined file `.pipeline/spec.md` (brief + spec, under 80 lines). Blocking questions → ask and stop. Data model or rules change → show the user and **STOP for approval**.
2. Visual change? Have `designer` produce a before/after image or a small mockup, publish it, **STOP for approval**. No visual change → skip.
3. One developer: `frontend` if it is mostly UI, otherwise `backend`. It may touch both sides' files.
4. `qa`. Auto-add `security` when rules, auth, households/invites, notifications, export or dietary matching changed.
5. `reviewer` (screenshots only if UI changed), then `reporter`, then `npm run codemap`.
6. Commit, push, open the PR, tell the user. Merging deploys the live site but not `firestore.rules`; say so if rules changed. **Never merge.** Escalate to `/ship` if the change grows past ~5 files or adds a collection.
