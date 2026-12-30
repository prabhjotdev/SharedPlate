# Ready to shop — report
2026-12-30 · `claude/confident-archimedes-kues54` · Built directly from the approved mockup, without the agent pipeline

## Asked vs delivered
Asked: a button at the top of Shopping that lists only unchecked items, where checking one also checks it in its category.
Delivered: "Ready to shop (N)" opens a full-screen view of unchecked items under their category headings. It uses the same items, so changes show on everyone's phone. Checked items move to "In cart", where they can be put back. "Reset All" and "Clear Checked" now ask first.
Cut: nothing from the mockup.

Differences from the mockup:
- With several quick taps, rows move one second after the last tap, not one second after each, so the list never shifts mid-tapping.
- An item whose category no longer exists shows under Other. Before, it was counted but not shown.
- On a return visit without signal, the last loaded list stays on screen instead of the error.

## Approvals
Mockup: https://claude.ai/artifact/RiwkqQEKP64UJedwPdzkP5 (version 1798651533-f1ac), approved 2026-12-30 · Spec: not needed (no data model or rules change)

## Tests
Added: 11 unit. Gate: lint ✓ · types ✓ · unit ✓ · rules ✓ (rules unchanged) · build ✓
Emulator, two people signed in: live updates both ways, undo, checking items while offline and syncing after, phone back button, all done, reset, clear, cancel, offline first load and recovery.

## Security
No separate review run. No rules, data model or access changes; every query still filters on `householdId`.

## Review
Not run.

## Open risks and follow-ups
- Not tested on a real phone. Check tap comfort and the top and bottom edges in the installed app.
- "In cart" is forgotten if the app is closed mid-trip. The checks themselves are saved.
- Opening the app with no signal still can't show the list; there is no offline storage.
- Adding an item that is already on the list, checked, still creates a duplicate.
