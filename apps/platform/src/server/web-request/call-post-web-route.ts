import 'server-only';

import { postToWebApp } from '@platform/server/web-request/post-to-web-app';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, HTTP_STATUS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';

type TPostWebRouteCall<TSuccess, TRefusal extends string> = {
  path: string;
  context: { tenantId: string; postId: string };
  body?: Record<string, unknown>;
  log: { skipped: string; failed: string };
  readSuccess: (response: Response) => Promise<TMaybeUndefined<TSuccess>>;
  recheckRefusal: () => Promise<TMaybeUndefined<TRefusal>>;
};

// The web routes stop themselves at 80 seconds; the margin covers the round trip.
const WEB_ROUTE_TIMEOUT_MS = 90_000;

export const callPostWebRoute = async <TSuccess, TRefusal extends string>({
  path,
  context,
  body,
  log,
  readSuccess,
  recheckRefusal,
}: TPostWebRouteCall<TSuccess, TRefusal>) => {
  const response = await postToWebApp({
    path,
    body: { ...context, ...body },
    timeoutMs: WEB_ROUTE_TIMEOUT_MS,
  });

  if (!response) {
    logger.error(log.skipped, context);
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
  if (response.status === HTTP_STATUS.OK) {
    const success = await readSuccess(response);
    if (success) return success;
  }
  if (response.status === HTTP_STATUS.FORBIDDEN) {
    const refusal = await recheckRefusal();
    if (refusal) return refusedOutcome(refusal);
  }

  logger.error(log.failed, { ...context, responseStatus: response.status });
  return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
};
