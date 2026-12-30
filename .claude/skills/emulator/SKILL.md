---
name: emulator
description: Start, seed, reset and stop the local Firebase emulator (project demo-sharedplate). Use before running the app, screenshots or rule tests.
---
- Start (keeps data between runs in `.emulator-data/`): `npm run emu` — run in the background. Needs Java 21+. UI: http://127.0.0.1:4000, Firestore 8080, Auth 9099.
- Seed sample data (emulator must be running): `npm run seed:emu`. It resets the emulator first. Sign in with email **alex@example.com** (owner) or **sam@example.com** (member), password `password`.
- **Never `npm run seed`.** That one wipes and rewrites the live recipe library.
- App against the emulator: `npm run dev:emu` (http://localhost:5173). Plain `npm run dev` uses the real project from `.env`.
- One-shot (start → command → stop): `npx firebase emulators:exec --only firestore,auth --project demo-sharedplate "<command>"`. It can't run while `npm run emu` holds the ports.
- In Playwright, sign in and then click through the app: loading an inner URL directly redirects to Home.
- New accounts work too: sign up in the app, then create a household or join "Sample Kitchen" with a code from Settings.
- IPv6 "EAFNOSUPPORT ::1" warnings are harmless in the cloud container.
- The project id starts with `demo-`, so it can never reach real Firebase. Never pass another `--project`.
