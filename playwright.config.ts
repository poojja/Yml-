import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: isCI,              // a leftover test.only() fails CI instead of silently skipping everything
  retries: isCI ? 1 : 0,         // max ONE retry; a test that passes on retry is reported as "flaky"
  workers: isCI ? 2 : undefined,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],                          // playwright-report/
    ['junit', { outputFile: 'reports/junit.xml' }],       // for Jenkins / Azure DevOps / test dashboards
    ['json', { outputFile: 'reports/results.json' }],     // read by scripts/test-summary.js
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000', // env decides the target, never hardcode
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'api', testMatch: /.*\.api\.spec\.ts/ },                    // no browser needed
    { name: 'chromium', testMatch: /.*\.e2e\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
  ],
});
