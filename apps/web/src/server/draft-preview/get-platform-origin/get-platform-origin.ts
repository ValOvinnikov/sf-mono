import type { TMaybeUndefined } from '@shinefold/config';
import { env } from '@web/utils/env/env';

export const getPlatformOrigin = (): TMaybeUndefined<string> =>
  env.PLATFORM_APP_URL ? new URL(env.PLATFORM_APP_URL).origin : undefined;
