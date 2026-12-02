import { faker } from '@faker-js/faker';
import { SANITY_PERSPECTIVE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { mockTenantSanityCredentials } from '@shinefold/db/testing/tenant-sanity-credentials/fixtures';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { isTenantStoreContext } from '@shinefold/service';
import {
  MOCK_TENANT_ID,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';

import { toTenantContentContext } from './to-tenant-content-context';

faker.seed(8359);

vi.mock('@shinefold/db', async () => ({
  ...(await vi.importActual('@shinefold/db/constants')),
  queries: { tenants: { toTenantSanityCredentials: vi.fn() } },
}));

const MOCK_CONTENT_VERSION = faker.number.int({ min: 1, max: 100 });
const MOCK_CREDENTIALS = mockTenantSanityCredentials();

const toTenantSanityCredentialsMock = vi.mocked(
  queries.tenants.toTenantSanityCredentials,
);

const MOCK_STORE_TENANT = mockTenant({
  ...MOCK_POSTGRES_CONTENT_STORE,
  contentVersion: MOCK_CONTENT_VERSION,
});

const toStoreContext = (isDraftPreview: boolean) => {
  const context = toTenantContentContext(MOCK_STORE_TENANT, isDraftPreview);
  assert(context && isTenantStoreContext(context));
  return context;
};

describe(toTenantContentContext, () => {
  describe('for a Sanity tenant with credentials', () => {
    beforeEach(() => {
      toTenantSanityCredentialsMock.mockReturnValue(MOCK_CREDENTIALS);
    });

    it("reads the tenant from its project's credentials", () => {
      expect(toTenantContentContext(mockTenant(), false)).toEqual(
        MOCK_CREDENTIALS,
      );
    });

    it('reads draft copies for a draft preview', () => {
      expect(toTenantContentContext(mockTenant(), true)).toEqual({
        ...MOCK_CREDENTIALS,
        perspective: SANITY_PERSPECTIVE.DRAFTS,
      });
    });
  });

  it('has no context for a Sanity tenant without credentials', () => {
    expect(toTenantContentContext(mockTenant(), false)).toBeUndefined();
  });

  it('never reads a Postgres tenant from Sanity', () => {
    toStoreContext(false);

    expect(toTenantSanityCredentialsMock).not.toHaveBeenCalled();
  });

  it("scopes a Postgres tenant's context to the tenant and its default language", () => {
    const { tenantId, defaultLocale, perspective } = toStoreContext(false);

    expect({ tenantId, defaultLocale, perspective }).toEqual({
      tenantId: MOCK_TENANT_ID,
      defaultLocale: MOCK_STORE_TENANT.locale,
      perspective: undefined,
    });
  });

  it('reads draft copies of a Postgres tenant for a draft preview', () => {
    const { perspective } = toStoreContext(true);

    expect(perspective).toBe(SANITY_PERSPECTIVE.DRAFTS);
  });
});
