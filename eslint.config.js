import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Violations that existed when these rules were introduced are recorded in
// eslint-suppressions.json; only new ones fail. After fixing an old one, run
// `npx eslint . --prune-suppressions`.
export default defineConfig([
  globalIgnores(['dist', 'dev-dist', 'coverage', '.claude/worktrees', '.pipeline', '.emulator-data']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      // Small files keep agents' reads cheap and reviews focused.
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'firebase/firestore',
          message: 'Put Firestore calls in src/services/ and import from there.',
        }],
      }],
    },
  },
  {
    files: ['src/services/**', 'firestore-tests/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['src/data/**', '**/*.test.{ts,tsx}'],
    rules: { 'max-lines': 'off' },
  },
  {
    files: ['**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
])
