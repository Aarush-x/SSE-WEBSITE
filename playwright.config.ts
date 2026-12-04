import { defineConfig, devices } from '@playwright/test';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const baseURL = 'http://localhost:4327';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results/playwright',
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host localhost --port 4327 --ignore-lock',
    url: baseURL,
  },
});
