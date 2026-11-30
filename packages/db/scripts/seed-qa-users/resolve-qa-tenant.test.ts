import { faker } from '@faker-js/faker';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestMember } from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  insertTestTenantDomain,
  MOCK_MISSING_TENANT_DOMAIN,
} from '@shinefold/db/testing/tenant-domains/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { resolveQaTenant } from './resolve-qa-tenant';

vi.mock('@shinefold/db/client');

faker.seed(8293);

const MOCK_OWNER_EMAIL = faker.internet.email().toLowerCase();
const MOCK_EDITOR_EMAIL = faker.internet.email().toLowerCase();

const db = useQueryTestDb();
const tenant = useTestTenant(db);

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

    const { owner, ownerEmail } = await resolveQaTenant(tenant().primaryDomain);

    expect(owner.id).toBe(userId);
    expect(ownerEmail).toBe(MOCK_OWNER_EMAIL);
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
