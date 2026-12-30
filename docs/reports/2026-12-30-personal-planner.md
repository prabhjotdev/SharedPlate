# Personal planner — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly, without the agent pipeline

## Asked vs delivered
Asked: a planner for each person instead of one for the household.
Delivered: the Planner opens to My week. A meal is for Just me or Everyone. Other members' weeks can be viewed but not changed. Picking a recipe for Everyone notes what others avoid.
Also fixed: meal reminders looked for meals where the planner never saved them, so they never appeared. They now list your meals and the shared ones. They still only appear while the app is open.

## Approvals
Mockup and plan (including the rules change): approved by the user in chat.

## Data and rules
`mealPlanItems` gains an optional `forUserId`: a user, or null for everyone. Meals without it belong to whoever added them. Rules: people add meals only for themselves or everyone, and remove only their own or shared ones. **The rules must be published by hand.** The app works before that, but the limits are not enforced.

## Tests
Added: 2 unit, 3 rules. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (41) · build ✓
Emulator, two people at once: own, shared and older meals, live updates, removing, viewing another week. Earlier planner, restrictions and shopping checks repeated.

## Security
Rules tested for planning or removing someone else's meals and for posing as someone else. No separate review run.

## Review
Not run.

## Open risks and follow-ups
- Meals planned earlier for the whole family now show only for whoever added them. Add them again as Everyone.
- A shared meal with something you avoid is flagged when picking it and on the recipe page, but not in the week itself.
- Reminders tested with a simulated clock, not a real notification. Nothing tested on a real phone.
