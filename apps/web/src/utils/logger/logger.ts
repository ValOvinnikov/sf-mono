import type { TMaybeUndefined } from '@shinefold/config';
import {
  createLogger,
  type ILogger,
  type TLogContext,
} from '@shinefold/insight';
import { peekEnteredTenantId } from '@web/server/request-context/request-context-store/request-context-store';

const serviceLogger = createLogger({ service: 'web' });

const withTenant = (
  tenantId: TMaybeUndefined<string>,
  context?: TLogContext,
): TMaybeUndefined<TLogContext> =>
  tenantId ? { tenantId, ...context } : context;

const bindTenant = (readTenantId: () => TMaybeUndefined<string>): ILogger => ({
  error: (event, context) =>
    serviceLogger.error(event, withTenant(readTenantId(), context)),
  warn: (event, context) =>
    serviceLogger.warn(event, withTenant(readTenantId(), context)),
  info: (event, context) =>
    serviceLogger.info(event, withTenant(readTenantId(), context)),
  debug: (event, context) =>
    serviceLogger.debug(event, withTenant(readTenantId(), context)),
});

export const logger = bindTenant(peekEnteredTenantId);

/** For code outside a `[tenant]/[locale]` render, which the request-context store does not reach. */
export const tenantLogger = (tenantId: TMaybeUndefined<string>): ILogger =>
  bindTenant(() => tenantId);
