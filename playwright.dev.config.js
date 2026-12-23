import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: 'dev.spec.js',
  use: {
    baseURL: 'http://localhost:4174',
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: 'npx vite --port 4174 --strictPort',
    url: 'http://localhost:4174/dev.html',
  },
})
