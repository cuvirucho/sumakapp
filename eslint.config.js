import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Context/hook infrastructure: co-locating a hook with its provider is
    // intentional, and our effects are genuine external subscriptions
    // (Firestore onSnapshot / Auth listeners), so relax these two rules here.
    files: ['src/context/**/*.jsx', 'src/hooks/**/*.js'],
    rules: {
      'react-refresh/only-export-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    // Route config: exports the router object (not a component) and declares
    // lazy() route components — fast-refresh rules don't apply here.
    files: ['src/router.jsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Cloud Functions run on Node, not in the browser.
    files: ['functions/**/*.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
