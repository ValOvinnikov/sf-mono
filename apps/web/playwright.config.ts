import { defineConfig, devices } from '@playwright/test';

const FREE_FIXTURE_SPECS = /\.free\.spec\.ts$/;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  timeout: 30_000,
  use: {
    trace: 'on-first-retry',
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      name: 'growth-en',
      testIgnore: FREE_FIXTURE_SPECS,
      use: { baseURL: process.env['SMOKE_URL'] },
    },
    {
      name: 'free',
      testMatch: FREE_FIXTURE_SPECS,
      use: { baseURL: process.env['SMOKE_FREE_URL'] },
    },
  ],
});
