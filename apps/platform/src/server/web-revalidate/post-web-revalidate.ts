import 'server-only';

import { postToWebApp } from '@platform/server/web-request/post-to-web-app';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';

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
  try {
    const response = await postToWebApp({
      path,
      body,
      timeoutMs: WEB_REVALIDATE_TIMEOUT_MS,
    });

    if (!response) {
      logger.error(log.skipped);
      return;
    }
    if (!response.ok) {
      logger.error(log.failed, { ...context, responseStatus: response.status });
    }
  } catch (error) {
    logger.error(log.error, { ...context, ...toLoggableError(error) });
  }
};
