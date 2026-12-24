import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import vercel from './vercel.json' with { type: 'json' }

// The preview server sends the same security headers as the real site, so the
// browser tests notice when a change breaks them.
const headers = Object.fromEntries(vercel.headers[0]!.headers.map(({ key, value }) => [key, value]))

export default defineConfig({
  plugins: [react()],
  // Small files inside the CSS would need a looser Content-Security-Policy.
  build: { assetsInlineLimit: 0 },
  server: { port: 5173 },
  preview: { headers },
  test: { include: ['src/**/*.test.ts'] },
})
