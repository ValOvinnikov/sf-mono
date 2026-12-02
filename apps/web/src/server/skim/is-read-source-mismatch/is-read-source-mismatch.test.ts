import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import {
  MOCK_TENANT_SANITY_CONTEXT,
  MOCK_TENANT_STORE_CONTEXT,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';

import { isReadSourceMismatch } from './is-read-source-mismatch';

const MOCK_SANITY_TENANT = mockTenant();
const MOCK_POSTGRES_TENANT = mockTenant(MOCK_POSTGRES_CONTENT_STORE);

describe(isReadSourceMismatch, () => {
  it.each([
    [
      'a Sanity read on a Sanity tenant',
      MOCK_TENANT_SANITY_CONTEXT,
      MOCK_SANITY_TENANT,
    ],
    [
      'a store read on a Postgres tenant',
      MOCK_TENANT_STORE_CONTEXT,
      MOCK_POSTGRES_TENANT,
    ],
  ])('matches %s', (_case, readTenant, tenant) => {
    expect(isReadSourceMismatch(readTenant, tenant)).toBe(false);
  });

  it.each([
    [
      'a Sanity read on a Postgres tenant',
      MOCK_TENANT_SANITY_CONTEXT,
      MOCK_POSTGRES_TENANT,
    ],
    [
      'a store read on a Sanity tenant',
      MOCK_TENANT_STORE_CONTEXT,
      MOCK_SANITY_TENANT,
    ],
  ])('flags %s', (_case, readTenant, tenant) => {
    expect(isReadSourceMismatch(readTenant, tenant)).toBe(true);
  });
});
