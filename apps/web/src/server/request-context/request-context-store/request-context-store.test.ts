import { LOCALE_ISO_CODES } from '@shinefold/config';
import { withMemoizingReactCache } from '@web/testing/shared/react-cache/memoizing-react-cache';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

import type * as TModule from './request-context-store';

const MOCK_LOCALE = LOCALE_ISO_CODES.EN;
const MOCK_FORGED_TENANT = 'not-a-tenant-id';

const loadStore = async (): Promise<typeof TModule> => {
  vi.doMock('react', withMemoizingReactCache);
  vi.resetModules();
  return import('./request-context-store');
};

describe('peekEnteredTenantId', () => {
  let store: typeof TModule;

  beforeEach(async () => {
    store = await loadStore();
  });

  it('answers the tenant the [tenant] render entered with', () => {
    store.getRequestContextStore().entry = {
      tenantId: MOCK_TENANT_ID,
      locale: MOCK_LOCALE,
    };

    expect(store.peekEnteredTenantId()).toBe(MOCK_TENANT_ID);
  });

  it('answers undefined before any render entered', () => {
    expect(store.peekEnteredTenantId()).toBeUndefined();
  });

  it('refuses an entered segment that is not a tenant id', () => {
    store.getRequestContextStore().entry = {
      tenantId: MOCK_FORGED_TENANT,
      locale: MOCK_LOCALE,
    };

    expect(store.peekEnteredTenantId()).toBeUndefined();
  });
});
