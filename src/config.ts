/**
 * Address of the server in worker/ that asks ChatGPT for recipes. It is public: the key stays on
 * the server. While this is empty, "Ask AI" does not appear.
 */
export const AI_URL: string = import.meta.env.VITE_AI_URL || ''
