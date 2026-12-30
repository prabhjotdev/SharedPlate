# Tidy-up 2: recipe page and Shopping — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly from the approved mockup, without the agent pipeline

## Asked vs delivered
Asked: the second of three tidy-up PRs.
Delivered: recipe actions in a labelled menu; clearer servings; Start Cooking in its own bar; shopping list actions in a menu; favorite and delete on the item's edit screen.
Added beyond the mockup: dietary warnings on the recipe page and in the planner's recipe list; a "Show original amounts" link, replacing "Reset".
Also fixed: Duplicate opened "Recipe not found" or a blank page, and dropped the category; a saved edit showed the old version until the Recipes list was opened, so a newly added blocked ingredient was not flagged.

## Approvals
Mockup: https://claude.ai/artifact/Medb9xQvkAtqaWf6xU9TuU (version 1798657924-6a09), approved 2026-12-30 · Spec: not needed (no data model or rules change)

## Tests
Added: 7 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator: every recipe menu action, favorite, servings, cook mode; shopping with two people signed in (check, star, delete, reset); warnings on the recipe page, in the planner and right after an edit; Shopping in dark mode.

## Security
No separate review run. No rules, data model or access changes. Recipe edit, duplicate, favorite and delete calls moved to `src/services/recipeService.ts`.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone.
- Recipes only update live while the Recipes list is open. A change made by someone else does not show on the other pages, or in their dietary warnings, until then.
- Matching is by plain text, as before: "peanut" is found in "peanut butter", but a blocked "nuts" is not found in "walnut".
