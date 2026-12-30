# Tidy-up 1: Planner, colors, Settings title — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly from the approved mockup, without the agent pipeline

## Asked vs delivered
Asked: the first of three tidy-up PRs.
Delivered: the planner shows the whole week as one row per day; main buttons, links and focus rings are green instead of orange; Dietary Filters uses "Turn on" and "Turn off"; the Settings title stays at the top of the screen.
Also fixed: the planner and meal reminders worked out "today" in UTC, so in the Americas they moved to tomorrow in the evening. They now use the local day.
Not in this PR: Settings groups opening their own screens.

## Approvals
Mockup: https://claude.ai/artifact/Medb9xQvkAtqaWf6xU9TuU (version 1798657924-6a09), approved 2026-12-30 · Spec: not needed (no data model or rules change)

## Tests
Added: 10 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator: add and remove a meal, both weeks, open a recipe, 9 pm Pacific, offline error and recovery, filter on and flagged recipe, dark mode.

## Security
No separate review run. No rules, data model or access changes. Planner Firestore calls moved to `src/services/mealPlanService.ts`; the query still filters on `householdId`.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone.
- East of UTC, the old code stored meals one day early. Meals already planned there keep that stored date and will show on it.
- The recipe picker in the planner does not show dietary warnings. It did not before either.
