import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.{ts,tsx}', 'worker/src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
    // Tests must never reach a real Firebase project, even when a .env exists.
    env: { VITE_USE_EMULATOR: 'true' },
  },
})
