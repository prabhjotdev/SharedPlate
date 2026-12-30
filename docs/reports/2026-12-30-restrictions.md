# Household and personal restrictions — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly, without the agent pipeline

## Asked vs delivered
Asked: a household list of ingredients to avoid plus one per person, checked together, everywhere recipes appear.
Delivered: both lists on a new Restrictions page. Recipes, the Library, recipe pages, the recipe form and the planner's recipe list say what was found and whose list it is on. Recipes and the Library can hide flagged recipes.
Different from the mockup: "Delete it" on an old filter is now "I don't need it", and it or "Just me" settles the filter for that person only. Filters are shared, so deleting one could have removed someone else's warnings.
Also: singular and plural now match ("peanuts" finds "peanut butter"). Second part, the per-person planner, is not in this change.

## Approvals
Mockup and plan (including the rules change): approved by the user in chat.

## Data and rules
New collection `restrictions`: `{household}_household` for everyone, `{household}_{user}` per member. Members read all of them; only its owner writes a personal list. `dietaryFilters` gains an optional `handledBy`. **The rules must be published by hand, before merging.** They are safe with the current app.

## Tests
Added: 25 unit, 4 rules. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (38) · build ✓
Emulator, two people at once: both lists, live updates, moving an old filter, hiding, every place that warns, dark and desktop. Also with the old rules still live: recipes say they are not checked.

## Security
Rules tested for outsiders, other members' lists, wrong ids and moving a list to another household. No separate review run.

## Review
Not run.

## Open risks and follow-ups
- Matching is by word: "sugar" flags "sugar snap peas" and misses honey unless added.
- Not tested on a real phone.
- Next: per-person planner.
