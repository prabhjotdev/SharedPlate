---
name: feature-report
description: Template for the end-of-feature accountability report in docs/reports/. Use when compiling what each agent did.
---
Write `docs/reports/<YYYY-MM-DD>-<slug>.md` with exactly these sections, short and factual:

```
# <Feature> — report
Date · Branch · PR · Pipeline (/ship or /ship-lite)

## Asked vs delivered
One paragraph: the request, what shipped, what was cut and why.

## Approvals
Mockup: <artifact link + version> approved <date> · Spec: approved / not needed

## What each agent did
| Agent | Did | Files | Decisions |
(one row per agent that ran)

## Tests
Added: N unit, N rule. Gate: lint ✓/✗ · types ✓/✗ · unit ✓/✗ · rules ✓/✗/n.a. · design ✓/✗
Failures (verbatim), if any.

## Security
Each finding: FIX NEEDED / FIXED / ACCEPTABLE — one line each. "Not run" with reason if skipped.

## Review
VERDICT: <SHIP | NEEDS WORK | BLOCK> — quote the reviewer's main points.

## Open risks and follow-ups
Bullets. Include anything the user must test on their phone.
```
Under 120 lines. Quote failures and verdicts verbatim.
