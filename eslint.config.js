import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const layer = {
  deepModule: {
    group: ['@/modules/*/*'],
    message: 'Import modul lain lewat index.ts-nya: @/modules/<nama>.',
  },
  app: {
    group: ['@/app', '@/app/**'],
    message: 'Hanya src/app yang boleh merakit aplikasi.',
  },
  modules: {
    group: ['@/modules', '@/modules/**'],
    message: 'shared tidak boleh bergantung pada modules.',
  },
  ui: {
    group: ['@/shared/api', '@/shared/api/**', '**/api', '**/dto', '@tanstack/react-query'],
    message: 'Komponen dan halaman hanya memakai hooks modul, bukan api, dto, atau query langsung.',
  },
  dto: {
    group: ['**/dto'],
    message: 'dto hanya boleh dipakai oleh api.ts.',
  },
}

const restrict = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] })

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: restrict(layer.deepModule),
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrict(layer.deepModule, layer.modules, layer.app),
  },
  {
    files: ['src/modules/**/*.{ts,tsx}'],
    rules: restrict(layer.deepModule, layer.app),
  },
  {
    files: ['src/modules/*/components/**/*.{ts,tsx}', 'src/modules/*/pages/**/*.{ts,tsx}'],
    rules: restrict(layer.deepModule, layer.app, layer.ui),
  },
  {
    files: ['src/modules/*/hooks.ts', 'src/modules/*/types.ts'],
    rules: restrict(layer.deepModule, layer.app, layer.dto),
  },
])
