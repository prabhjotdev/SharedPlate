import { handleRequest, type Env } from './handler.ts'

interface Storage {
  get<T>(key: string): Promise<T | undefined>
  put(key: string, value: unknown): Promise<void>
}

/** Counts the household's requests per UTC day. One instance handles every request in turn. */
export class DailyLimiter {
  private storage: Storage

  constructor(state: { storage: Storage }) {
    this.storage = state.storage
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const today = new Date().toISOString().slice(0, 10)
    const saved = await this.storage.get<{ day: string; used: number }>('usage')
    const used = saved?.day === today ? saved.used : 0

    if (url.pathname === '/give-back') {
      await this.storage.put('usage', { day: today, used: Math.max(0, used - 1) })
      return Response.json({ allowed: true })
    }
    const allowed = used < Number(url.searchParams.get('limit'))
    if (allowed) await this.storage.put('usage', { day: today, used: used + 1 })
    return Response.json({ allowed })
  }
}

export default {
  fetch: (request: Request, env: Env) => handleRequest(request, env),
}
