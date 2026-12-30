# AI recipes — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly, without the agent pipeline

## Asked vs delivered
Asked: get recipes from ChatGPT inside the app with the user's own key, without Firebase's paid plan.
Delivered: "Ask AI" in the Library sends what you'd like and what to avoid to a small Cloudflare server, which asks ChatGPT. You choose which recipes to keep, and they go to a new "Your household" part of the Library, marked "AI".
**It stays hidden until the server is set up** (`worker/README.md`).
Changed from the mockup: short error messages now name setup problems (key, credit, household), and asking for everyone also covers old filters another member may still use.

## Approvals
Mockup and plan (including the rules change): approved by the user in chat.

## Data and rules
New `householdLibrary` collection: members of the household can read, add and remove, not edit. **The rules must be published by hand.**

## Tests
Added: 19 unit, 4 rules. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (45) · build ✓ · server build ✓
Emulator, two people, with the server running locally and a pretend ChatGPT: ask, failure, cancel, review, save, open, copy to My Recipes, remove, daily limit. Earlier shopping, startup, restrictions and planner checks repeated.

## Security
The key exists only in Cloudflare. The server asks Firestore for the household using the person's own sign-in, so Google checks the sign-in and the rules check membership. Refused requests never reach ChatGPT. One request can't use more than 11,000 output tokens. No separate review run.

## Review
Not run.

## Open risks and follow-ups
- Not tested with the real ChatGPT, Cloudflare or a real phone.
- Cancelled requests still count towards the daily limit and may still cost money.
- Warnings match words in the ingredient list, so "honey" is not flagged as sugar. Read recipes before cooking for someone with an allergy.
