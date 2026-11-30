import { test } from '@playwright/test';
import { hasLength } from '@shinefold/utils/primitives';
import { SMOKE_ENV } from '@web/constants/smoke-env';

import { expectPageRenders } from './helpers/expect-page-renders';
import { passVercelProtection } from './helpers/pass-vercel-protection';
import { requireSmokeEnv } from './helpers/require-smoke-env';

const SITE_URL_SEPARATOR = /\s+/;

const siteUrls = (process.env[SMOKE_ENV.SMOKE_SITE_URLS] ?? '')
  .split(SITE_URL_SEPARATOR)
  .filter(Boolean);

test.describe('site home smoke', () => {
  if (!hasLength(siteUrls)) {
    test('names at least one site', () => {
      requireSmokeEnv(SMOKE_ENV.SMOKE_SITE_URLS);
    });
  }

  for (const siteUrl of siteUrls) {
    test(`${siteUrl} renders with a 200 response and no console errors`, async ({
      context,
      page,
    }) => {
      await passVercelProtection(context, siteUrl);

      await expectPageRenders(page, siteUrl);
    });
  }
});
