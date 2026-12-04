import type { ILogger } from '@shinefold/insight';
import type * as TModule from '@web/utils/logger/logger';
import { withTenant } from '@web/utils/logger/with-tenant/with-tenant';

export const logger = {
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
  debug: vi.fn(),
} satisfies ILogger;

export const tenantLogger = vi.fn<typeof TModule.tenantLogger>((tenantId) => ({
  error: (event, context) => logger.error(event, withTenant(tenantId, context)),
  warn: (event, context) => logger.warn(event, withTenant(tenantId, context)),
  info: (event, context) => logger.info(event, withTenant(tenantId, context)),
  debug: (event, context) => logger.debug(event, withTenant(tenantId, context)),
}));
