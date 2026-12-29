---
name: ship
description: Full SharedPlate feature pipeline with the whole agent team and user approval gates. Use for big features, anything touching data, rules, households or dietary matching, or when the user says /ship.
disable-model-invocation: true
---
# /ship $ARGUMENTS

You are the **lead**. You orchestrate; you do not write feature code. Work on a branch `feat/<slug>` (or the branch this session was told to use). Clear `.pipeline/` first.

1. **Brief** — run `architect` (pass 1). If it lists blocking questions, ask the user and stop.
2. **Mockup** (skip if the feature has no screen) — run `designer`. Publish `.pipeline/mockup/index.html` as a private Artifact, send the user the link with a 3-line summary of the brief. **STOP. Wait for approval.** On comments: read them, re-run designer, republish to the same link. Repeat until the user approves.
3. Record approval in `.pipeline/approved.md` (artifact URL + version), copy the mockup to `docs/designs/<slug>/`.
4. **Spec** — run `architect` (pass 2). Show the user a 10-line summary (data, rules, files). **STOP** for approval if it changes data model or rules; otherwise continue and say so.
5. **Build** — run `backend` first for the shared signatures and commit them, then `backend` and `frontend` in parallel worktrees (`isolation: "worktree"`); merge both into the feature branch.
6. **Check** — run `qa`; if rules, auth, households/invites, notifications, export or dietary matching changed, also `security`. On failure, send the exact failure back to the owning agent once; if it fails again, stop and tell the user.
7. **Review** — run `reviewer`. NEEDS WORK → one fix round, then re-review. BLOCK → stop and tell the user.
8. **Report** — run `reporter`, then `npm run codemap`. Commit, push, open a PR whose body links the report and the approved mockup.
9. Tell the user: PR link, verdict, anything they must test on their phone, and that merging deploys the live site. If `firestore.rules` changed, say that the merge does NOT deploy rules and they must do it themselves. **Never merge.**

Never touch live Firebase. `.pipeline/` is git-ignored, so worktrees don't have it: give agents in a worktree the absolute path of the main checkout's `.pipeline/`. Keep hand-offs short: each agent reads files, not this conversation.
