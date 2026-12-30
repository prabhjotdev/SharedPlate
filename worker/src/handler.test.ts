import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { handleRequest, readRequest, type Env } from './handler.ts'
import { DailyLimiter } from './index.ts'

const ask = { want: 'soups', count: 3, avoid: ['sugar', 'banana'] }
const recipes = [{ title: 'Soup' }]
let env: Env
let member: number
let openai: () => Response
const sent: { url: string; init: RequestInit }[] = []

const json = (status: number, body: object) => Response.json(body, { status })
const openaiCalls = () => sent.filter(({ url }) => url.includes('openai'))
const post = (body: unknown = ask, headers: Record<string, string> = { Authorization: 'Bearer alex' }) =>
  handleRequest(new Request('https://worker.test/', { method: 'POST', headers, body: JSON.stringify(body) }), env)

beforeEach(() => {
  sent.length = 0
  member = 200
  openai = () => json(200, { choices: [{ message: { content: JSON.stringify({ recipes }) } }] })
  const values = new Map<string, unknown>()
  const limiter = new DailyLimiter({
    storage: { get: async <T>(key: string) => values.get(key) as T, put: async (key, value) => void values.set(key, value) },
  })
  env = {
    OPENAI_API_KEY: 'test-key', FIREBASE_PROJECT_ID: 'demo-sharedplate', HOUSEHOLD_ID: 'h1', DAILY_LIMIT: '2',
    LIMITER: { idFromName: (name) => name, get: () => ({ fetch: (url) => limiter.fetch(new Request(url)) }) },
  }
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    sent.push({ url, init })
    return url.includes('openai') ? openai() : json(member, {})
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('gives a member recipes, passing on what to avoid', async () => {
  const response = await post()
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ recipes })
  expect(sent[0].url).toContain('/households/h1')
  expect(sent[0].init.headers).toEqual({ Authorization: 'Bearer alex' })
  const body = JSON.parse(String(openaiCalls()[0].init.body))
  expect(JSON.parse(body.messages[1].content)).toEqual(ask)
})

it.each([[401, 401, 'signed-out'], [403, 403, 'not-enabled'], [404, 403, 'not-enabled'], [400, 502, 'no-database']])(
  'spends nothing when the household check answers %i',
  async (firestore, status, error) => {
    member = firestore
    const response = await post()
    expect([response.status, await response.json()]).toEqual([status, { error }])
    expect(openaiCalls()).toHaveLength(0)
  }
)

it('refuses requests without a sign-in or that the app would not send', async () => {
  expect((await post(ask, {})).status).toBe(401)
  for (const bad of [null, {}, { ...ask, count: 500 }, { ...ask, want: 'x'.repeat(301) }, { ...ask, avoid: [1] }]) {
    expect(readRequest(bad)).toBeNull()
    expect((await post(bad)).status).toBe(400)
  }
  expect(sent).toHaveLength(0)
})

it('stops at the daily limit and starts again the next day', async () => {
  vi.useFakeTimers({ now: new Date('2026-12-30T12:00:00Z'), toFake: ['Date'] })
  await post()
  await post()
  const third = await post()
  expect([third.status, await third.json()]).toEqual([429, { error: 'daily-limit', limit: 2 }])
  expect(openaiCalls()).toHaveLength(2)
  vi.setSystemTime(new Date('2026-12-31T00:01:00Z'))
  expect((await post()).status).toBe(200)
  vi.useRealTimers()
})

it.each([
  [401, { code: 'invalid_api_key', message: 'Incorrect key: test-key' }, 'bad-key', 'OpenAI 401 invalid_api_key'],
  [429, { code: 'insufficient_quota' }, 'no-credit', 'OpenAI 429 insufficient_quota'],
  [429, { code: 'credit_balance_exhausted', type: 'insufficient_quota' }, 'no-credit', 'OpenAI 429 credit_balance_exhausted'],
  [429, { code: 'project_spend_limit_exceeded', type: 'insufficient_quota' }, 'spend-limit', 'OpenAI 429 project_spend_limit_exceeded'],
  [429, { code: 'rate_limit_exceeded' }, 'busy', 'OpenAI 429 rate_limit_exceeded'],
  [404, { code: 'model_not_found' }, 'no-model', 'OpenAI 404 model_not_found'],
  [500, { code: null }, 'unavailable', 'OpenAI 500'],
])('explains when OpenAI answers %i, without using up the limit or showing the key', async (status, body, error, detail) => {
  openai = () => json(status, { error: body })
  for (let i = 0; i < 3; i++) {
    const text = await (await post()).text()
    expect(JSON.parse(text)).toEqual({ error, detail })
    expect(text).not.toContain('test-key')
  }
})

it('says when the AI declines or its answer is cut short', async () => {
  for (const content of [null, '{"recipes":[{"title":"So']) {
    openai = () => json(200, { choices: [{ message: { content } }] })
    expect(await (await post()).json()).toEqual({ error: 'unreadable' })
  }
})

it('says so when it has not been set up', async () => {
  env.OPENAI_API_KEY = ''
  expect(await (await post()).json()).toEqual({ error: 'not-configured' })
  env = { ...env, OPENAI_API_KEY: 'test-key', HOUSEHOLD_ID: '' }
  expect(await (await post()).json()).toEqual({ error: 'not-enabled' })
  expect(sent).toHaveLength(0)
})
