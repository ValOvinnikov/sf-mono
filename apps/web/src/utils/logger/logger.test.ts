import { RSS_LOG } from '@web/constants/rss';
import { peekEnteredTenantId } from '@web/server/request-context/request-context-store/request-context-store';
import {
  MOCK_OTHER_TENANT_ID,
  MOCK_TENANT_ID,
} from '@web/testing/shared/tenant/fixtures';

import { logger, tenantLogger } from './logger';

vi.unmock('@web/utils/logger/logger');
vi.mock(
  '@web/server/request-context/request-context-store/request-context-store',
  () => ({ peekEnteredTenantId: vi.fn() }),
);

const lastErrorLine = (): Record<string, unknown> =>
  JSON.parse(String(vi.mocked(console.error).mock.calls.at(-1)?.[0]));

describe('web logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(peekEnteredTenantId).mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('logger, once a [tenant] render has entered', () => {
    beforeEach(() => {
      vi.mocked(peekEnteredTenantId).mockReturnValue(MOCK_TENANT_ID);
    });

    it('adds the entered tenant', () => {
      logger.error(RSS_LOG.POSTS_FETCH_FAILED);

      expect(lastErrorLine()).toMatchObject({
        service: 'web',
        tenantId: MOCK_TENANT_ID,
      });
    });

    it('keeps a tenantId the call site passes over the entered one', () => {
      logger.error(RSS_LOG.POSTS_FETCH_FAILED, {
        tenantId: MOCK_OTHER_TENANT_ID,
      });

      expect(lastErrorLine()).toMatchObject({
        tenantId: MOCK_OTHER_TENANT_ID,
      });
    });

    it('keeps the entered tenant when the call site passes tenantId: undefined', () => {
      logger.error(RSS_LOG.POSTS_FETCH_FAILED, { tenantId: undefined });

      expect(lastErrorLine()).toMatchObject({ tenantId: MOCK_TENANT_ID });
    });
  });

  it('writes a logger line without a tenant when no render entered one', () => {
    logger.error(RSS_LOG.POSTS_FETCH_FAILED);

    expect(lastErrorLine()).not.toHaveProperty('tenantId');
  });

  describe(tenantLogger, () => {
    it('adds the tenant it was given', () => {
      tenantLogger(MOCK_OTHER_TENANT_ID).error(RSS_LOG.POSTS_FETCH_FAILED);

      expect(lastErrorLine()).toMatchObject({
        tenantId: MOCK_OTHER_TENANT_ID,
      });
    });

    it('writes the line without a tenant when given none', () => {
      tenantLogger(undefined).error(RSS_LOG.POSTS_FETCH_FAILED);

      expect(lastErrorLine()).not.toHaveProperty('tenantId');
    });
  });
});
