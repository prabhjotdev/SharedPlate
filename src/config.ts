const isEmulator = import.meta.env.VITE_USE_EMULATOR === 'true'

/**
 * Address of the server in worker/ that asks ChatGPT for recipes. It is public: the key stays on
 * the server. While this is empty, "Ask AI" does not appear. The emulator never uses the live one.
 */
export const AI_URL: string =
  import.meta.env.VITE_AI_URL || (isEmulator ? '' : 'https://sharedplate-ai.prabhjotdev5.workers.dev')
