export interface Env {
  OPENAI_API_KEY: string
  FIREBASE_PROJECT_ID: string
  /** The only household that may use the key. */
  HOUSEHOLD_ID: string
  OPENAI_MODEL?: string
  DAILY_LIMIT?: string
  /** Local testing only. */
  FIRESTORE_URL?: string
  OPENAI_URL?: string
  LIMITER: {
    idFromName(name: string): unknown
    get(id: unknown): { fetch(url: string): Promise<Response> }
  }
}

export interface RecipeRequest {
  want: string
  count: number
  avoid: string[]
}

const CORS = {
  // Safe for any site: access depends on the sign-in sent with each request, never on cookies
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Max-Age': '86400',
}

const reply = (status: number, body: object) => Response.json(body, { status, headers: CORS })
const fail = (status: number, error: string, extra: object = {}) => reply(status, { error, ...extra })

const INSTRUCTIONS = `You write recipes for a home cooking app. The user message is JSON.
"want" describes the recipes they would like. "count" is how many different recipes to write.
"avoid" lists ingredients that must not be used, in any form: no recipe may contain them, foods made from them, or products that usually contain them. Never suggest them as optional or as a substitute.
If "want" asks for something in "avoid", leave it out and use something else.
If "want" is not about food, write easy weeknight dinners.
Each ingredient is one line with an amount, such as "2 cups spinach". Each step is one short sentence, without a number. Give safe internal temperatures for meat, poultry, fish and eggs.`

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['recipes'],
  properties: {
    recipes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'servings', 'prepMinutes', 'cookMinutes', 'difficulty', 'category', 'ingredients', 'steps'],
        properties: {
          title: { type: 'string' },
          servings: { type: 'integer' },
          prepMinutes: { type: 'integer' },
          cookMinutes: { type: 'integer' },
          difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
          category: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'vegetarian', 'quick-meals'] },
          ingredients: { type: 'array', items: { type: 'string' } },
          steps: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
}

/** The request, or null when it is not one the app would send. */
export function readRequest(body: unknown): RecipeRequest | null {
  if (typeof body !== 'object' || body === null) return null
  const { want, count, avoid } = body as Record<string, unknown>
  if (typeof want !== 'string' || want.length > 300) return null
  if (typeof count !== 'number' || ![3, 5, 10].includes(count)) return null
  if (!Array.isArray(avoid) || avoid.length > 300) return null
  if (!avoid.every((name) => typeof name === 'string' && name.length <= 100)) return null
  return { want: want.trim(), count, avoid }
}

/**
 * Asks Firestore for the household as the person who is asking. Its rules only show a household
 * to its members, and Firestore checks that the sign-in is real, so an answer means they belong.
 */
async function checkMember(token: string, env: Env): Promise<'ok' | 'signed-out' | 'not-enabled' | 'no-database'> {
  const base = env.FIRESTORE_URL || 'https://firestore.googleapis.com'
  const path = `projects/${encodeURIComponent(env.FIREBASE_PROJECT_ID.trim())}/databases/(default)/documents/households/${encodeURIComponent(env.HOUSEHOLD_ID.trim())}`
  const response = await fetch(`${base}/v1/${path}?mask.fieldPaths=name`, { headers: { Authorization: token } })
  if (response.ok) return 'ok'
  if (response.status === 401) return 'signed-out'
  if (response.status === 403 || response.status === 404) return 'not-enabled'
  console.error('Firestore answered', response.status)
  return 'no-database'
}

const askOpenAI = ({ want, count, avoid }: RecipeRequest, env: Env) =>
  fetch(`${env.OPENAI_URL || 'https://api.openai.com'}/v1/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.OPENAI_API_KEY.trim()}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(85_000),
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-5.4-mini',
      // Caps what one request can cost
      max_completion_tokens: 1000 + count * 1000,
      messages: [
        { role: 'system', content: INSTRUCTIONS },
        { role: 'user', content: JSON.stringify({ want: want || 'easy weeknight dinners', count, avoid }) },
      ],
      response_format: { type: 'json_schema', json_schema: { name: 'recipes', strict: true, schema: SCHEMA } },
    }),
  })

/** Why OpenAI said no. Its codes: https://developers.openai.com/api/docs/guides/error-codes */
async function explainRefusal(response: Response): Promise<Response> {
  const body = (await response.json().catch(() => null)) as { error?: { code?: string; type?: string } } | null
  const code = body?.error?.code ?? ''
  // The status and code say what happened without repeating the key, which OpenAI's message can quote
  const detail = `OpenAI ${response.status} ${code}`.trim()
  console.error('Refused:', detail)

  if (response.status === 401) return fail(502, 'bad-key', { detail })
  if (/(spend|usage)_limit_exceeded$/.test(code)) return fail(502, 'spend-limit', { detail })
  if (code === 'credit_balance_exhausted' || code === 'insufficient_quota') return fail(502, 'no-credit', { detail })
  if (body?.error?.type === 'insufficient_quota') return fail(502, 'no-credit', { detail })
  if (code === 'model_not_found') return fail(502, 'no-model', { detail })
  if (response.status === 429) return fail(502, 'busy', { detail })
  return fail(502, 'unavailable', { detail })
}

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (request.method !== 'POST') return fail(405, 'bad-request')
  if (!env.OPENAI_API_KEY || !env.FIREBASE_PROJECT_ID) return fail(500, 'not-configured')
  // The app then shows the household's ID, ready to copy into the settings
  if (!env.HOUSEHOLD_ID) return fail(403, 'not-enabled')

  const token = request.headers.get('Authorization') ?? ''
  if (!/^Bearer \S+$/.test(token)) return fail(401, 'signed-out')
  const asked = readRequest(await request.json().catch(() => null))
  if (!asked) return fail(400, 'bad-request')

  try {
    const member = await checkMember(token, env)
    if (member !== 'ok') return fail({ 'signed-out': 401, 'not-enabled': 403, 'no-database': 502 }[member], member)

    const limit = Number(env.DAILY_LIMIT) || 20
    const limiter = env.LIMITER.get(env.LIMITER.idFromName('household'))
    const { allowed } = (await (await limiter.fetch(`https://limiter/take?limit=${limit}`)).json()) as { allowed: boolean }
    if (!allowed) return fail(429, 'daily-limit', { limit })

    const response = await askOpenAI(asked, env)
    if (!response.ok) {
      await limiter.fetch('https://limiter/give-back')
      return explainRefusal(response)
    }
    const answer = (await response.json()) as { choices: { finish_reason?: string; message: { content: string | null } }[] }
    const { finish_reason: ending, message } = answer.choices[0]
    try {
      return reply(200, { recipes: JSON.parse(message.content ?? '').recipes })
    } catch {
      // Empty when the AI declined, and cut short when it wrote too much
      console.error('Unreadable answer, ended by:', ending)
      return fail(502, 'unreadable')
    }
  } catch (error) {
    console.error('Could not get recipes:', error instanceof Error ? error.message : 'unknown error')
    return fail(502, error instanceof Error && error.name === 'TimeoutError' ? 'too-slow' : 'unavailable')
  }
}
