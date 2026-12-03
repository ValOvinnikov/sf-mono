import { defineConfig, devices } from '@playwright/test';
import { SMOKE_ENV } from '@web/constants/smoke-env';

const FREE_FIXTURE_SPECS = /\.free\.spec\.ts$/;
const SMOKE_SPECS = /\.smoke\.spec\.ts$/;
const GROWTH_EN_IGNORED_SPECS = [FREE_FIXTURE_SPECS, SMOKE_SPECS];
const SMOKE_POSTGRES_URL = process.env[SMOKE_ENV.SMOKE_POSTGRES_URL];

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
      testIgnore: GROWTH_EN_IGNORED_SPECS,
      use: { baseURL: process.env[SMOKE_ENV.SMOKE_URL] },
    },
    ...(SMOKE_POSTGRES_URL
      ? [
          {
            name: 'growth-en-postgres',
            testIgnore: GROWTH_EN_IGNORED_SPECS,
            use: { baseURL: SMOKE_POSTGRES_URL },
          },
        ]
      : []),
    {
      name: 'free',
      testMatch: FREE_FIXTURE_SPECS,
      use: { baseURL: process.env[SMOKE_ENV.SMOKE_FREE_URL] },
    },
    {
      name: 'smoke',
      testMatch: SMOKE_SPECS,
    },
  ],
});
