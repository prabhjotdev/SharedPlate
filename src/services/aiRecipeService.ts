import { auth } from './firebase'
import { AI_URL } from '../config'
import { readAiRecipes, type DraftRecipe } from '../utils/aiRecipes'

export class AiError extends Error {
  code: string
  limit?: number
  /** OpenAI's own error code, when it gave one. */
  detail?: string

  constructor(code: string, { limit, detail }: { limit?: number; detail?: string } = {}) {
    super(code)
    this.code = code
    this.limit = limit
    this.detail = detail
  }
}

export interface AiRequest {
  want: string
  count: number
  avoid: string[]
}

/** Asks the server in worker/ for recipes. Throws an AiError that says what went wrong. */
export async function requestAiRecipes(request: AiRequest, cancel: AbortSignal): Promise<DraftRecipe[]> {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new AiError('signed-out')

  // Stops when cancelled or after 100 seconds (older iPhones can't combine signals)
  const stop = new AbortController()
  cancel.addEventListener('abort', () => stop.abort())
  const timer = setTimeout(() => stop.abort(), 100_000)

  const response = await fetch(AI_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal: stop.signal,
  }).finally(() => clearTimeout(timer))
  const answer = await response.json().catch(() => ({}))
  if (!response.ok) throw new AiError(answer.error ?? 'unavailable', answer)

  const recipes = readAiRecipes(answer.recipes)
  if (recipes.length === 0) throw new AiError('unreadable')
  return recipes
}
