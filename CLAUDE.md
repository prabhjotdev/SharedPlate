# SharedPlate

Private, mobile-first recipe app for a household: shared recipes, a curated library, cook mode, shopping list, meal planner, dietary filters. React 19 + Vite 7 + TypeScript + Tailwind 4 + Redux Toolkit + React Router 7 + Firebase (Auth, Firestore, Hosting, Messaging), installable as a PWA.

## Read first, not everything
- `docs/CODEMAP.md` — every module and its exports. Read this instead of searching the tree.
- `src/types/index.ts` and `firestore.rules` — the real data model and access rules.
- `BACKLOG.md` — what is done and what the user wants next.
- `docs/ARCHITECTURE.md`, `docs/WIREFRAMES.md` — original MVP design, partly out of date. Trust the code where they differ.
- Skills hold the details: `emulator`, `rules-test`, `mockup`, `new-feature`, `feature-report`. Load the one you need.

## Commands
- `npm run check` — lint + types + unit tests, failures only. Must pass before you finish (a hook enforces it).
- `npm run test:rules` — security-rule tests in the emulator (needs Java 21+).
- `npm run emu` / `npm run seed:emu` / `npm run dev:emu` — local emulator, sample data, app on it.
- `npm run new-feature -- <name> [collection]` — scaffold a feature. Never hand-write the boilerplate.
- `npm run codemap` — refresh `docs/CODEMAP.md` after adding or renaming modules.
- `npm run build` — production build.

## Hard rules
1. **Never touch live data.** Emulator project `demo-sharedplate` only. No Firebase deploy/login/use, no real project ids, no `.env` reads. Never run `npm run seed`: it wipes and rewrites the live recipe library.
2. **Never merge, never force-push, never push to main.** A merge to main deploys the live site. Open a PR; the user merges.
3. **Rules are not deployed by the merge.** The workflow deploys Hosting only. If `firestore.rules` changes, tell the user to deploy it.
4. **User approval gates:** no UI code before the mockup is approved; no data-model/rules change before the spec is approved.
5. **Household isolation.** Every shared document carries `householdId`; every query filters on it; every rule checks membership. Every rule change ships with rule tests.
6. **Firestore only through `src/services/`.** Lint blocks new imports elsewhere; older pages and hooks that do it are baselined, so move the calls when you change them.
7. **Dietary warnings are a safety feature.** Never let a recipe with a blocked ingredient look safe. Changes to matching need tests.
8. **Calendar days are local `YYYY-MM-DD`.** Never `toISOString()` for a day: some existing code does, and it is a bug, not a pattern.
9. **Theme classes only** (`primary-*`, `accent-*`, `warm-*`, Tailwind grays), with `dark:` pairs. No raw hex in components. Tap targets ≥ 44px.
10. **Files ≤ 300 lines** (lint). Pure logic in `src/utils/` with tests; components stay thin.
11. New fields are additive and optional; don't rename or remove stored fields without a migration in the spec.
12. **No secrets or real people's data** in code, fixtures or logs.

## Lint baseline
`eslint-suppressions.json` records violations that predate these rules; only new ones fail. Never add to it. After fixing an old one, run `npx eslint . --prune-suppressions`.

## Layout
`src/pages` (one per route, routes in `src/App.tsx`) · `src/components/<area>` and `src/components/ui` · `src/hooks` · `src/services` (Firebase client and one service per domain) · `src/store` (Redux slices) · `src/utils` (pure logic) · `src/types/index.ts` · `src/data` (library recipes: `.js` is what gets seeded, `.ts` is an unused copy) · `firestore.rules` + `firestore-tests/` · `worker/` (Cloudflare server behind "Ask AI"; merging to main can deploy it, setup in its README) · `scripts/` · `.claude/` (agents, skills, hooks).

## Working style
- Pipelines: `/ship-lite` (default) and `/ship` (big or sensitive features). Agents hand off through short files in `.pipeline/` (git-ignored); final reports go in `docs/reports/`.
- Keep hand-off files short. Quote failures verbatim. Ask the user rather than guess.
- Match the style of the file you edit; semicolon use differs between files.
- Commit small, descriptive messages; push your feature branch; open a PR with the report linked.
