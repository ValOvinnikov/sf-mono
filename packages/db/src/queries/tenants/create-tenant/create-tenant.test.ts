import { ERROR_CODE } from '@shinefold/config/constants';
import { CONTENT_SOURCE, TENANT_STATUS } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  MOCK_TENANT_VALUES,
  unwrapOk,
} from '@shinefold/db/testing/tenants/fixtures';
import {
  MOCK_SELF_SERVE_DOMAIN,
  MOCK_SELF_SERVE_PADDED_DOMAIN,
  MOCK_SELF_SERVE_SCHEME_DOMAIN,
} from '@shinefold/db/testing/tenants/self-serve-fixtures';

import { createTenant, type TCreateTenantInput } from './create-tenant';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();

const MOCK_TENANT_INPUT: TCreateTenantInput = {
  ...MOCK_TENANT_VALUES,
  status: TENANT_STATUS.ACTIVE,
};

afterEach(async () => {
  await db().delete(schema.tenants);
});

describe(createTenant, () => {
  it('inserts a tenant row from the input and returns it', async () => {
    const result = await createTenant(MOCK_TENANT_INPUT);

    const [row] = await db().select().from(schema.tenants);
    const {
      name,
      primaryDomain,
      sanityProjectId,
      sanityDataset,
      locale,
      plan,
      status,
    } = row ?? {};
    expect(result).toEqual({ ok: true, data: row });
    expect({
      name,
      primaryDomain,
      sanityProjectId,
      sanityDataset,
      locale,
      plan,
      status,
    }).toEqual(MOCK_TENANT_INPUT);
  });

  it('creates the tenant on Sanity, the only source its credentials serve', async () => {
    const { contentSource } = unwrapOk(await createTenant(MOCK_TENANT_INPUT));

    expect(contentSource).toBe(CONTENT_SOURCE.SANITY);
  });

  it.each([
    ['a scheme-prefixed value', MOCK_SELF_SERVE_SCHEME_DOMAIN],
    ['a trailing-slash value', `${MOCK_SELF_SERVE_DOMAIN}/`],
    ['a whitespace-padded value', MOCK_SELF_SERVE_PADDED_DOMAIN],
  ])(
    'rejects %s for primaryDomain without writing a row',
    async (_description, primaryDomain) => {
      const result = await createTenant({
        ...MOCK_TENANT_INPUT,
        primaryDomain,
      });

      const rows = await db().select().from(schema.tenants);
      expect(result).toEqual({
        ok: false,
        error: ERROR_CODE.DB_INVALID_DOMAIN,
      });
      expect(rows).toEqual([]);
    },
  );
});
