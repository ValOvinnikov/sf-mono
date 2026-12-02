import 'server-only';

import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import {
  HTTP_METHOD,
  MEDIA_TYPE,
  REQUEST_HEADER,
} from '@shinefold/config/constants';

const WEB_REVALIDATE_TIMEOUT_MS = 5000;

type TWebRevalidateLog = {
  skipped: string;
  failed: string;
  error: string;
};

type TWebRevalidateRequest = {
  path: string;
  body: Record<string, unknown>;
  log: TWebRevalidateLog;
  context?: Record<string, unknown>;
};

export const postWebRevalidate = async ({
  path,
  body,
  log,
  context,
}: TWebRevalidateRequest): Promise<void> => {
  const { WEB_APP_URL: webAppUrl, SITE_CONFIG_REVALIDATE_SECRET: secret } = env;

  if (!webAppUrl || !secret) {
    logger.error(log.skipped);
    return;
  }

  try {
    const response = await fetch(new URL(path, webAppUrl), {
      method: HTTP_METHOD.POST,
      headers: {
        Authorization: `Bearer ${secret}`,
        [REQUEST_HEADER.CONTENT_TYPE]: MEDIA_TYPE.JSON,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(WEB_REVALIDATE_TIMEOUT_MS),
    });

    if (!response.ok) {
      logger.error(log.failed, { ...context, responseStatus: response.status });
    }
  } catch (error) {
    logger.error(log.error, { ...context, ...toLoggableError(error) });
  }
};
