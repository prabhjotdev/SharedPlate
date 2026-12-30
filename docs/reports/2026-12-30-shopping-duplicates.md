# No more duplicate shopping items — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly, without the agent pipeline

## Asked vs delivered
Asked: adding something already on the shopping list should not create a second copy.
Delivered: adding by hand, from Favorites or from a recipe now updates the item already on the list.
- Still to buy: both amounts are kept ("1 bag + 2 bags").
- Already checked: it goes back on the list, with the new amount if one was given.
- Recipe ingredients count up ("× 2"), because their amount is part of the name.
Also fixed: a new item could show twice for a moment; a note could not be removed; a failed add said nothing.

## Approvals
Direction agreed in chat. No mockup (no new screens, only messages). Spec: not needed (no data model or rules change).

## Tests
Added: 10 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator, with two people signed in: each case above.

## Security
No separate review run. No rules, data model or access changes. The new read filters on `householdId`.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone.
- Duplicates already on a list stay until someone deletes them.
- Only the same name matches: "Red lentils" and "¾ cups red lentils" stay separate.
- Two people adding the same new item at the same moment can still create two.
