import { faker } from '@faker-js/faker';
import { QA_FIXTURE } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import { readTestContentDocuments } from '@shinefold/db/testing/content-documents/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  insertTestTenantDomain,
  MOCK_MISSING_TENANT_DOMAIN,
} from '@shinefold/db/testing/tenant-domains/fixtures';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { runSeedQaTenant } from './run';

vi.mock('@shinefold/db/client');

faker.seed(8350);

const MOCK_DEVELOPMENT_HOST = faker.internet.domainName();
const MOCK_OTHER_HOST = faker.internet.domainName();
const MOCK_UNKNOWN_FIXTURE = faker.lorem.word().toUpperCase();

const db = useQueryTestDb();
const tenant = useTestTenant(db, MOCK_POSTGRES_CONTENT_STORE);

function useDatabaseHost(host: string): void {
  vi.stubEnv('DATABASE_URL', `postgresql://${host}/${faker.lorem.word()}`);
}

function argv(domain: string, fixture: string = QA_FIXTURE.SCRATCH): string[] {
  return [`--tenant=${domain}`, `--fixture=${fixture}`];
}

async function readSeededCount(): Promise<number> {
  return (await readTestContentDocuments(db(), tenant().id)).length;
}

beforeEach(async () => {
  vi.stubEnv('DEVELOPMENT_DB_HOST', MOCK_DEVELOPMENT_HOST);
  useDatabaseHost(MOCK_DEVELOPMENT_HOST);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await insertTestTenantDomain(db(), tenant().id, tenant().primaryDomain);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await db().delete(schema.contentDocuments);
  await db().delete(schema.contentAssets);
});

describe(runSeedQaTenant, () => {
  it('seeds the fixture into the tenant that serves the domain', async () => {
    await runSeedQaTenant(argv(tenant().primaryDomain));

    expect(await readSeededCount()).toBeGreaterThan(0);
  });

  it('refuses a database that is not the development database', async () => {
    useDatabaseHost(MOCK_OTHER_HOST);

    await expect(runSeedQaTenant(argv(tenant().primaryDomain))).rejects.toThrow(
      MOCK_OTHER_HOST,
    );
    expect(await readSeededCount()).toBe(0);
  });

  it('refuses a fixture that does not exist', async () => {
    await expect(
      runSeedQaTenant(argv(tenant().primaryDomain, MOCK_UNKNOWN_FIXTURE)),
    ).rejects.toThrow(QA_FIXTURE.SCRATCH);
    expect(await readSeededCount()).toBe(0);
  });

  it('refuses a domain no tenant serves', async () => {
    await expect(
      runSeedQaTenant(argv(MOCK_MISSING_TENANT_DOMAIN)),
    ).rejects.toThrow(MOCK_MISSING_TENANT_DOMAIN);
  });
});
