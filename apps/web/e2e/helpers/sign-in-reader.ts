import type { BrowserContext } from '@playwright/test';
import { buildAppCookies } from '@shinefold/auth/sessions/app-cookies';
import { AUTH_APP } from '@shinefold/config/constants';
import { SMOKE_ENV } from '@web/constants/smoke-env';

import { requireSmokeEnv } from './require-smoke-env';

const SECURE_PROTOCOL = 'https:';

export const signInReader = async (
  context: BrowserContext,
  baseURL: string,
): Promise<void> => {
  const token = requireSmokeEnv(SMOKE_ENV.SMOKE_READER_SESSION_TOKEN);

  const { sessionToken } = buildAppCookies(
    AUTH_APP.SITE,
    new URL(baseURL).protocol === SECURE_PROTOCOL,
  );

  await context.addCookies([
    { name: sessionToken.name, value: token, url: baseURL },
  ]);
};
