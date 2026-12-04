import type { ILogger } from '@shinefold/insight';
import type * as TModule from '@web/utils/logger/logger';

export const logger = {
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
  debug: vi.fn(),
} satisfies ILogger;

export const tenantLogger = vi.fn<typeof TModule.tenantLogger>(() => logger);
