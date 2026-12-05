import { faker } from '@faker-js/faker';
import { LOCALE_ISO_CODES, TENANT_PLAN } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { insertTestMember } from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  insertTestTenantDomain,
  MOCK_MISSING_TENANT_DOMAIN,
} from '@shinefold/db/testing/tenant-domains/fixtures';
import {
  MOCK_POSTGRES_CONTENT_STORE,
  MOCK_SANITY_CONTENT_STORE,
} from '@shinefold/db/testing/tenants/content-store';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import {
  resolvePostgresEditorQaTenant,
  resolveQaTenant,
  resolveQaTenantOnPostgres,
} from './resolve-qa-tenant';

vi.mock('@shinefold/db/client');

faker.seed(8293);

const MOCK_OWNER_EMAIL = faker.internet.email().toLowerCase();
const MOCK_EDITOR_EMAIL = faker.internet.email().toLowerCase();

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const sanityTenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);
const postgresTenant = useTestTenant(db, {
  ...MOCK_POSTGRES_CONTENT_STORE,
  plan: TENANT_PLAN.GROWTH,
  additionalLocales: [LOCALE_ISO_CODES.NL],
});
const englishOnlyPostgresTenant = useTestTenant(db, {
  ...MOCK_POSTGRES_CONTENT_STORE,
  plan: TENANT_PLAN.GROWTH,
});

afterEach(async () => {
  await db().delete(schema.users);
});

describe(resolveQaTenant, () => {
  beforeEach(async () => {
    await insertTestTenantDomain(db(), tenant().id, tenant().primaryDomain);
  });

  it("resolves the tenant's existing owner", async () => {
    const { userId } = await insertTestMember(
      db(),
      tenant().id,
      MOCK_OWNER_EMAIL,
    );

    const { owner } = await resolveQaTenant(tenant().primaryDomain);

    expect(owner.id).toBe(userId);
  });

  it('refuses a tenant with no owner, naming it', async () => {
    await insertTestMember(db(), tenant().id, MOCK_EDITOR_EMAIL, {
      role: MEMBERSHIP_ROLE.EDITOR,
    });

    await expect(resolveQaTenant(tenant().primaryDomain)).rejects.toThrow(
      tenant().primaryDomain,
    );
  });

  it('refuses a domain no tenant serves', async () => {
    await expect(resolveQaTenant(MOCK_MISSING_TENANT_DOMAIN)).rejects.toThrow(
      MOCK_MISSING_TENANT_DOMAIN,
    );
  });
});

describe(resolveQaTenantOnPostgres, () => {
  beforeEach(async () => {
    await insertTestTenantDomain(
      db(),
      sanityTenant().id,
      sanityTenant().primaryDomain,
    );
    await insertTestMember(db(), sanityTenant().id, MOCK_OWNER_EMAIL);
  });

  it('refuses a tenant whose content is on Sanity, naming it', async () => {
    await expect(
      resolveQaTenantOnPostgres(sanityTenant().primaryDomain),
    ).rejects.toThrow(sanityTenant().primaryDomain);
  });
});

describe(resolvePostgresEditorQaTenant, () => {
  async function ownedDomain(qaTenant: () => TTenant) {
    await insertTestTenantDomain(db(), qaTenant().id, qaTenant().primaryDomain);
    await insertTestMember(db(), qaTenant().id, MOCK_OWNER_EMAIL);

    return qaTenant().primaryDomain;
  }

  it('resolves a Growth tenant on Postgres with Dutch live', async () => {
    const { tenant: resolved } = await resolvePostgresEditorQaTenant(
      await ownedDomain(postgresTenant),
    );

    expect(resolved.id).toBe(postgresTenant().id);
  });

  it('refuses a tenant without Dutch live, naming it', async () => {
    const domain = await ownedDomain(englishOnlyPostgresTenant);

    await expect(resolvePostgresEditorQaTenant(domain)).rejects.toThrow(domain);
  });
});
