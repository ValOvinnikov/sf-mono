import {
  MOCK_POSTGRES_CONTENT_SOURCE,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { TENANT_PROVISIONING_STATUS } from '@shinefold/db/constants';

import { isTenantProvisioned } from './is-tenant-provisioned';

describe(isTenantProvisioned, () => {
  it('counts a Sanity site with its project as provisioned', () => {
    expect(isTenantProvisioned(mockReadyTenant())).toBe(true);
  });

  it('counts a Sanity site without a project as not provisioned', () => {
    expect(
      isTenantProvisioned(mockReadyTenant({ sanityProjectId: null })),
    ).toBe(false);
  });

  it('counts a ready Postgres site as provisioned without a Sanity project', () => {
    const tenant = mockReadyTenant({
      ...MOCK_POSTGRES_CONTENT_SOURCE,
      sanityProjectId: null,
    });

    expect(isTenantProvisioned(tenant)).toBe(true);
  });

  it('counts a Postgres site still provisioning as not provisioned', () => {
    const tenant = mockReadyTenant({
      ...MOCK_POSTGRES_CONTENT_SOURCE,
      provisioningStatus: TENANT_PROVISIONING_STATUS.PROVISIONING,
    });

    expect(isTenantProvisioned(tenant)).toBe(false);
  });
});
