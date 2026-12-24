import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The preview server sends the same security headers as the real site, so the
// browser tests notice when a change breaks them.
const headers = Object.fromEntries(
  [...readFileSync('deploy/headers.conf', 'utf8').matchAll(/^add_header (\S+) "(.*)" always;$/gm)].map((m) => [m[1]!, m[2]!]),
)

export default defineConfig({
  plugins: [react()],
  // Small files inside the CSS would need a looser Content-Security-Policy.
  build: { assetsInlineLimit: 0 },
  server: { port: 5173 },
  preview: { headers },
  test: { include: ['src/**/*.test.ts'] },
})
