import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Unit testai (Vitest). E2E testai paleidžiami atskirai per Playwright.
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // Padengimas matuojamas programos logikai (src/utils).
      // UI komponentai tikrinami E2E testais (tests/e2e).
      include: ['src/utils/**/*.js'],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: './coverage',
      // Jei padengimas mažesnis - testai (ir CI) nepraeina
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
})
