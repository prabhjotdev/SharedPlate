---
name: new-feature
description: Scaffold a new feature area (page, service, slice, pure logic, test) with one command instead of writing boilerplate. Use whenever a spec adds a new feature area.
---
Run: `npm run new-feature -- <kebab-name> [collection]` e.g. `npm run new-feature -- pantry-items pantryItems`.

It creates `src/pages/<Name>Page.tsx`, `src/services/<name>Service.ts`, `src/store/<name>Slice.ts` and `src/utils/<name>.ts` with a test, registers the slice in `src/store/index.ts`, and refreshes `docs/CODEMAP.md`. Then fill in the TODOs — do not rewrite the structure. It refuses to overwrite existing files.

It does not add the route in `src/App.tsx`, the type in `src/types/index.ts`, or the Firestore rule. A new collection is unreadable until `firestore.rules` has a match for it: see the `rules-test` skill.
