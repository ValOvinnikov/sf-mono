import 'server-only';

import { env } from '@platform/utils/env/env';
import {
  HTTP_METHOD,
  MEDIA_TYPE,
  REQUEST_HEADER,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TWebAppRequest = {
  path: string;
  body: Record<string, unknown>;
  timeoutMs: number;
};

export const postToWebApp = async ({
  path,
  body,
  timeoutMs,
}: TWebAppRequest): Promise<TMaybeUndefined<Response>> => {
  const { WEB_APP_URL: webAppUrl, SITE_CONFIG_REVALIDATE_SECRET: secret } = env;

  if (!webAppUrl || !secret) return undefined;

  return fetch(new URL(path, webAppUrl), {
    method: HTTP_METHOD.POST,
    headers: {
      Authorization: `Bearer ${secret}`,
      [REQUEST_HEADER.CONTENT_TYPE]: MEDIA_TYPE.JSON,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
};
