import { defineConfig } from '@playwright/test'
const crossBrowser = process.env.PLAYWRIGHT_CROSS_BROWSER === '1'
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4173)
const baseURL = 'http://127.0.0.1:' + port
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 60000,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  projects: crossBrowser
    ? [
        { name: 'firefox', use: { browserName: 'firefox', launchOptions: {} } },
        { name: 'webkit', use: { browserName: 'webkit', launchOptions: {} } },
      ]
    : [
        { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
        { name: 'tablet', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
        {
          name: 'mobile',
          use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
        },
      ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort --port ' + port,
    url: baseURL,
  },
})
