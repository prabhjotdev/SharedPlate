# SharedPlate AI server

A small Cloudflare Worker behind "Ask AI" in the Library. It keeps the ChatGPT key out of the app, checks that the person asking belongs to one household, and counts requests per day.

## Set it up

Do this after the pull request that adds this folder is merged.

1. **Firebase:** publish the new `firestore.rules` (Firestore Database → Rules).
2. **Cloudflare:** create a free account. Under Compute → Workers & Pages, create a "Hello World" Worker named `sharedplate-ai`. Then open its Settings → Build, connect the GitHub repository and set:
   - Production branch: `main`
   - Build command: leave empty
   - Deploy command: `npx wrangler deploy --config worker/wrangler.jsonc`
   - Enable Preview builds: off, so only merged code runs with your key

   The next merge to `main` puts the code live. The Worker's address then shows `{"error":"bad-request"}` in a browser, because it only answers the app.
3. In the Worker's Settings → Variables and Secrets, add:

   | Name | Type | Value |
   |---|---|---|
   | `OPENAI_API_KEY` | Secret | The ChatGPT key |
   | `FIREBASE_PROJECT_ID` | Text | Firebase → Project settings → Project ID |
   | `HOUSEHOLD_ID` | Text | Leave out at first; "Ask AI" shows it (step 6) |

4. **OpenAI:** set a monthly budget and turn off automatic top-ups.
5. Put the Worker's address (`https://sharedplate-ai.….workers.dev`) in `src/config.ts` as `AI_URL` and merge that. It is not a secret. "Ask AI" now appears.
6. Tap "Get recipes" once. The app says AI recipes aren't turned on and shows the household's ID. Add it as `HOUSEHOLD_ID`, then try again.

Never put the key in the app, in GitHub or in a chat.

## Optional settings

- `DAILY_LIMIT`: requests per day for the household, 20 if left out. The day changes at midnight UTC.
- `OPENAI_MODEL`: `gpt-5.4-mini` if left out.

## Tests

`npm run check` in the main folder covers this folder too.
