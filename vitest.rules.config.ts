import { defineConfig } from 'vitest/config'

// Security-rule tests. Run through `npm run test:rules`, which starts the
// Firestore emulator first. Files share one emulator, so they run one at a time.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['firestore-tests/**/*.rules.test.ts'],
    fileParallelism: false,
    testTimeout: 20000,
  },
})
