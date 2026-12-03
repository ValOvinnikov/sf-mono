import { AUTH_APP } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestMember } from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sha256Hex } from '@shinefold/utils/hash';
import { eq } from 'drizzle-orm';

import { QA_SITELESS_EMAIL } from './qa-users';
import { removeQaSite } from './remove-qa-site';
import {
  resetSitelessQaSession,
  resetSitelessQaUser,
} from './reset-siteless-qa-user';

vi.mock('@shinefold/db/client');
vi.mock('./remove-qa-site');

const MOCK_DEVELOPMENT_DB_HOST = 'ep-dev-123.eu-central-1.aws.neon.tech';
const MOCK_PRODUCTION_DB_HOST = 'ep-prod-456.eu-central-1.aws.neon.tech';

const db = useQueryTestDb();
const ownedTenant = useTestTenant(db);

function stubDatabaseEnv(databaseHost: string): void {
  vi.stubEnv('DATABASE_URL', `postgres://user:pass@${databaseHost}/db`);
  vi.stubEnv('DEVELOPMENT_DB_HOST', MOCK_DEVELOPMENT_DB_HOST);
}

const DEPROVISION_ENV = {
  SANITY_MANAGEMENT_TOKEN: 'sanity-token',
  VERCEL_TOKEN: 'vercel-token',
  VERCEL_PROJECT_ID_WEB: 'web-project',
  TENANT_ROOT_DOMAIN: 'example.test',
};

function stubDeprovisionEnv(isSet: boolean): void {
  for (const [name, value] of Object.entries(DEPROVISION_ENV)) {
    vi.stubEnv(name, isSet ? value : undefined);
  }
}

beforeEach(() => {
  stubDatabaseEnv(MOCK_DEVELOPMENT_DB_HOST);
  stubDeprovisionEnv(true);
});

afterEach(async () => {
  await db().delete(schema.users);
});

describe(resetSitelessQaSession, () => {
  it('writes nothing when DATABASE_URL is not the development database', async () => {
    stubDatabaseEnv(MOCK_PRODUCTION_DB_HOST);

    await expect(resetSitelessQaSession()).rejects.toThrow(
      MOCK_PRODUCTION_DB_HOST,
    );

    expect(await db().select().from(schema.users)).toEqual([]);
  });

  it('removes a site the user owns with the deprovision env, dry run off', async () => {
    await insertTestMember(db(), ownedTenant().id, QA_SITELESS_EMAIL);

    await resetSitelessQaSession();

    expect(removeQaSite).toHaveBeenCalledWith(
      expect.objectContaining({ id: ownedTenant().id }),
      expect.objectContaining({ dryRun: false }),
    );
  });
});

describe(resetSitelessQaUser, () => {
  it('needs no deprovision env when the user owns no site', async () => {
    stubDeprovisionEnv(false);

    await expect(resetSitelessQaUser()).resolves.toEqual(expect.any(String));
  });

  it('returns the platform token of the only session the siteless user holds', async () => {
    const token = await resetSitelessQaUser();

    const sessions = await db()
      .select({
        sessionToken: schema.sessions.sessionToken,
        app: schema.sessions.app,
      })
      .from(schema.sessions);
    expect(sessions).toEqual([
      { sessionToken: sha256Hex(token), app: AUTH_APP.PLATFORM },
    ]);
  });

  it('reuses the siteless user an earlier reset created', async () => {
    await resetSitelessQaUser();
    await resetSitelessQaUser();

    expect(await db().select().from(schema.users)).toHaveLength(1);
  });

  it('leaves the memberships of a user that is not an owner untouched', async () => {
    await insertTestMember(db(), ownedTenant().id, QA_SITELESS_EMAIL, {
      role: MEMBERSHIP_ROLE.EDITOR,
    });

    await resetSitelessQaUser();

    const memberships = await db()
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.tenantId, ownedTenant().id));
    expect(memberships).toHaveLength(1);
    expect(removeQaSite).not.toHaveBeenCalled();
  });
});
