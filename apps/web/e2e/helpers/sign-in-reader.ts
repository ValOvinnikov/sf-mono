import type { BrowserContext } from '@playwright/test';
import { buildAppCookies } from '@shinefold/auth/sessions/app-cookies';
import { AUTH_APP } from '@shinefold/config/constants';

const SECURE_PROTOCOL = 'https:';

export const signInReader = async (
  context: BrowserContext,
  baseURL: string,
): Promise<void> => {
  const token = process.env['SMOKE_READER_SESSION_TOKEN'];

  if (!token) {
    throw new Error(
      "SMOKE_READER_SESSION_TOKEN is unset: run db:seed-qa-users and copy this tenant's SITE token.",
    );
  }

  const { sessionToken } = buildAppCookies(
    AUTH_APP.SITE,
    new URL(baseURL).protocol === SECURE_PROTOCOL,
  );

  await context.addCookies([
    { name: sessionToken.name, value: token, url: baseURL },
  ]);
};
