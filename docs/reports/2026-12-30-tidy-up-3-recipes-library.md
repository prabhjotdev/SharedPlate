# Tidy-up 3: Recipes, Library and desktop — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly from the approved mockup, without the agent pipeline

## Asked vs delivered
Asked: the last of three tidy-up PRs.
Delivered: search first and Favorites in the category row; compact recipe cards; cooking time and proper category names in the Library; recipes in columns on tablet and desktop, with search beside the categories.
Added beyond the mockup: recipes stay live on every page with the bottom bar; a dietary warning on the library recipe page; "couldn't load" messages with Try again; warnings are orange everywhere.
Also fixed: adding a library recipe dropped its category; deleting a recipe could flash "Recipe not found".

## Approvals
Mockup: https://claude.ai/artifact/Medb9xQvkAtqaWf6xU9TuU (version 1798657924-6a09), approved 2026-12-30 · Spec: not needed (no data model or rules change)

## Tests
Added: 6 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator: search, favorites, filters, library, adding a library recipe, hiding flagged recipes, one person editing and deleting a recipe while another has it open, offline, dark mode, phone, tablet and desktop. The checks from tidy-up 2 were run again.

## Security
No separate review run. No rules, data model or access changes. Recipe and library reads moved to `src/services/`; the recipe query still filters on `householdId`.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone.
- Favorites can no longer be combined with a category, as in the mockup.
- Library recipes added before this change have no category. Set it from Edit.
- Settings groups opening their own screens were in the mockup and are not built.
