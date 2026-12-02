import { REQUEST_LOG } from '@web/constants/request';
import { isErrorLogged } from '@web/utils/logged-error';
import { logger } from '@web/utils/logger/logger';
import { toUrlPathname } from '@web/utils/to-url-pathname';
import type { Instrumentation } from 'next';

export const logRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  if (isErrorLogged(error)) {
    return;
  }

  logger.error(REQUEST_LOG.UNHANDLED_ERROR, {
    error,
    routePath: context.routePath,
    routeType: context.routeType,
    method: request.method,
    path: toUrlPathname(request.path),
  });
};
