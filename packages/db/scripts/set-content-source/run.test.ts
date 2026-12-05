import { faker } from '@faker-js/faker';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { archiveTenant } from '@shinefold/db/queries/tenants/archive-tenant';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_SANITY_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import {
  MOCK_MISSING_TENANT_ID,
  unwrapOk,
} from '@shinefold/db/testing/tenants/fixtures';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { runSetContentSource } from './run';

vi.mock('@shinefold/db/client');

faker.seed(8379);

const MOCK_DEVELOPMENT_HOST = faker.internet.domainName();
const MOCK_OTHER_HOST = faker.internet.domainName();
const MOCK_UNKNOWN_SOURCE = faker.lorem.word().toUpperCase();
const MOCK_UNMOVED_SOURCES = [CONTENT_SOURCE.SANITY, CONTENT_SOURCE.SANITY];

const db = useQueryTestDb();
const tenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);
const otherTenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);

function useDatabaseHost(host: string): void {
  vi.stubEnv('DATABASE_URL', `postgresql://${host}/${faker.lorem.word()}`);
}

function argv(tenantId: string, source: string): string[] {
  return [`--tenant-id=${tenantId}`, `--source=${source}`];
}

async function readSources() {
  const [moved, untouched] = await Promise.all([
    readTestTenant(db(), tenant().id),
    readTestTenant(db(), otherTenant().id),
  ]);
  return [moved.contentSource, untouched.contentSource];
}

beforeEach(() => {
  vi.stubEnv('DEVELOPMENT_DB_HOST', MOCK_DEVELOPMENT_HOST);
  useDatabaseHost(MOCK_DEVELOPMENT_HOST);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe(runSetContentSource, () => {
  it('moves the named tenant to the given source and no other tenant', async () => {
    await runSetContentSource(argv(tenant().id, CONTENT_SOURCE.POSTGRES));

    expect(await readSources()).toEqual([
      CONTENT_SOURCE.POSTGRES,
      CONTENT_SOURCE.SANITY,
    ]);
  });

  it('refuses any database but the development one and writes nothing', async () => {
    useDatabaseHost(MOCK_OTHER_HOST);

    await expect(
      runSetContentSource(argv(tenant().id, CONTENT_SOURCE.POSTGRES)),
    ).rejects.toThrow(MOCK_OTHER_HOST);
    expect(await readSources()).toEqual(MOCK_UNMOVED_SOURCES);
  });

  it('refuses an unknown source and writes nothing', async () => {
    await expect(
      runSetContentSource(argv(tenant().id, MOCK_UNKNOWN_SOURCE)),
    ).rejects.toThrow(MOCK_UNKNOWN_SOURCE);
    expect(await readSources()).toEqual(MOCK_UNMOVED_SOURCES);
  });

  it('refuses an unknown tenant', async () => {
    await expect(
      runSetContentSource(
        argv(MOCK_MISSING_TENANT_ID, CONTENT_SOURCE.POSTGRES),
      ),
    ).rejects.toThrow(MOCK_MISSING_TENANT_ID);
    expect(await readSources()).toEqual(MOCK_UNMOVED_SOURCES);
  });

  it('refuses an archived tenant and writes nothing', async () => {
    unwrapOk(await archiveTenant(tenant().id));

    await expect(
      runSetContentSource(argv(tenant().id, CONTENT_SOURCE.POSTGRES)),
    ).rejects.toThrow(tenant().id);
    expect(await readSources()).toEqual(MOCK_UNMOVED_SOURCES);
  });
});
