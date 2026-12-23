import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:4173'

export default defineConfig({
  testDir: './tests',
  testIgnore: 'dev.spec.js',
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort --bypass-lock',
    url: baseURL,
  },
})
