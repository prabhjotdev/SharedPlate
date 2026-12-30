# Clear message when the app can't start — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly, without the agent pipeline

## Asked vs delivered
Asked: an error screen with Try again when the household can't load, instead of the setup screen.
Delivered: that, and the same for the sign-in check that runs before it, which sent people to the login page. Both try again by themselves when the connection returns, and offer Log out.
Also fixed: starting the app passed through login and setup, so refreshing any page opened Recipes. It now stays on the page.

## Approvals
Direction agreed in chat. No mockup: the screen reuses the existing "couldn't load" message. Spec: not needed (no data model or rules change).

## Tests
Added: 6 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator: start with the database unreachable, try again, automatic recovery, log out from the error, refresh on Shopping and Planner, log out and in as someone else, new user through setup. The household message itself is covered by unit tests only.

## Security
No separate review run. No rules or data changes. Pages still need a signed-in, verified user and a household; a failed check never lets anyone in.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone.
- The app still needs a connection to start. Recipes are not stored on the phone.
