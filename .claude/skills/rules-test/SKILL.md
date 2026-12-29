---
name: rules-test
description: Write and run Firestore security-rule tests in the emulator. Use whenever firestore.rules or the data model's access changes.
---
- Run: `npm run test:rules` (starts the Firestore emulator, runs `firestore-tests/*.rules.test.ts`, stops it). Needs Java 21+; stop `npm run emu` first, they share a port.
- Pattern: see `firestore-tests/household.rules.test.ts` — seed with `withSecurityRulesDisabled`, act as users with `env.authenticatedContext(uid).firestore()`, assert with `assertSucceeds` / `assertFails`. A new household collection usually just needs adding to its `SHARED` list.
- Every rule change needs: a member-allowed case, a stranger-denied case and a signed-out case; for updates, also that a document can't be moved to another household.
- `resource` is null when a document doesn't exist, so a rule reading `resource.data` denies the read. If the app listens to a document before creating it, allow `resource == null` for its owner.
- Keep `setLogLevel('silent')` so expected denials don't flood the output.
- Merging does not deploy rules (the workflow deploys Hosting only). Tell the user when rules changed so they can deploy them.
