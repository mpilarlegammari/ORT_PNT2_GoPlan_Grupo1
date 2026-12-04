import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: {
    browserName: 'chromium',
    channel: 'msedge',
    headless: true,
    baseURL: 'http://127.0.0.1:4175',
  },
  webServer: {
    command: 'node scripts/pwa-test-server.mjs',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false,
  },
})
