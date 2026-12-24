import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure' },
  projects: [
    { name: 'computer', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    env: { VITE_UMAMI_WEBSITE_ID: 'test-site' },
    command: 'npx vite build --outDir dist-e2e --logLevel warn && npx vite preview --outDir dist-e2e --port 3100 --strictPort',
    url: 'http://localhost:3100',
    reuseExistingServer: false,
  },
})
