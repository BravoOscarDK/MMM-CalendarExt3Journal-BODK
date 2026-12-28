import css from '@eslint/css'
import js from '@eslint/js'
import markdown from '@eslint/markdown'
import { defineConfig } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  { files: ['lib/calendar.mjs'], languageOptions: { globals: globals.browser } },
  {
    ignores: ['.tools/**', 'CX3_Shared/**', 'lib/iconify/**'],
  },
  {
    files: ['**/*.css'],
    languageOptions: { tolerant: true },
    plugins: { css },
    language: 'css/css',
    extends: ['css/recommended'],
    rules: {
      'css/no-invalid-properties': 'off',
      'css/use-baseline': 'off',
    },
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.node,
        Log: 'readonly',
        Module: 'readonly',
      },
    },
    extends: [js.configs.recommended],
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        config: 'readonly',
      },
    },
    extends: [js.configs.recommended],
    rules: {
      'no-unused-vars': 'off',
    },
  },
  {
    files: ['**/*.md'],
    plugins: { markdown },
    language: 'markdown/gfm',
    extends: ['markdown/recommended'],
    rules: {
      'markdown/no-space-in-emphasis': 'off',
    },
  },
])
