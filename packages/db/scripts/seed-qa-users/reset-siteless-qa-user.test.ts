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

const DEVELOPMENT_HOST = 'ep-dev-123.eu-central-1.aws.neon.tech';
const PRODUCTION_HOST = 'ep-prod-456.eu-central-1.aws.neon.tech';

const db = useQueryTestDb();
const ownedTenant = useTestTenant(db);

function stubDatabaseEnv(databaseHost: string): void {
  vi.stubEnv('DATABASE_URL', `postgres://user:pass@${databaseHost}/db`);
  vi.stubEnv('DEVELOPMENT_DB_HOST', DEVELOPMENT_HOST);
}

beforeEach(() => {
  stubDatabaseEnv(DEVELOPMENT_HOST);
  vi.stubEnv('SANITY_MANAGEMENT_TOKEN', 'sanity-token');
  vi.stubEnv('VERCEL_TOKEN', 'vercel-token');
  vi.stubEnv('VERCEL_PROJECT_ID_WEB', 'web-project');
  vi.stubEnv('TENANT_ROOT_DOMAIN', 'example.test');
});

afterEach(async () => {
  await db().delete(schema.users);
});

describe(resetSitelessQaSession, () => {
  it('writes nothing when DATABASE_URL is not the development database', async () => {
    stubDatabaseEnv(PRODUCTION_HOST);

    await expect(resetSitelessQaSession()).rejects.toThrow(PRODUCTION_HOST);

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

  it('seeds no other QA user', async () => {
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
