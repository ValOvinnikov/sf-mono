import type { BrowserContext } from '@playwright/test';
import {
  REQUEST_HEADER,
  VERCEL_BYPASS_COOKIE,
} from '@shinefold/config/constants';
import { SMOKE_ENV } from '@web/constants/smoke-env';

// Vercel answers the header with a bypass cookie, so later requests need no header and third-party fetches never carry one.
export const passVercelProtection = async (
  context: BrowserContext,
  url: string,
): Promise<void> => {
  const secret = process.env[SMOKE_ENV.VERCEL_AUTOMATION_BYPASS_SECRET];

  if (!secret) {
    return;
  }

  await context.request.get(url, {
    headers: {
      [REQUEST_HEADER.VERCEL_PROTECTION_BYPASS]: secret,
      [REQUEST_HEADER.VERCEL_SET_BYPASS_COOKIE]:
        VERCEL_BYPASS_COOKIE.SAME_SITE_LAX,
    },
  });
};
