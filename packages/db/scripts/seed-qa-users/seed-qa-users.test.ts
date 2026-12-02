import { faker } from '@faker-js/faker';
import { AUTH_APP, type TAuthApp } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { firstRowOrThrow } from '@shinefold/db/testing/first-row-or-throw';
import {
  insertTestMember,
  mockMembership,
} from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { insertTestSession } from '@shinefold/db/testing/sessions/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sha256Hex } from '@shinefold/utils/hash';
import { eq, ne } from 'drizzle-orm';

import { listQaUsers } from './qa-users';
import type { TQaTenant } from './resolve-qa-tenant';
import { seedQaUsers, type TSeededSession } from './seed-qa-users';
import { insertTestQaTenant } from './testing/qa-tenant';

vi.mock('@shinefold/db/client');

faker.seed(8294);

const MOCK_OWNER_EMAIL = faker.internet.email().toLowerCase();
const MOCK_POSTGRES_OWNER_EMAIL = faker.internet.email().toLowerCase();

type TSessionRow = { sessionToken: string; app: TAuthApp };

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const otherTenant = useTestTenant(db);
const postgresTenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.users);
});

function byToken(rows: TSessionRow[]): TSessionRow[] {
  return [...rows].sort((a, b) => a.sessionToken.localeCompare(b.sessionToken));
}

function storedRows(seeded: TSeededSession[]): TSessionRow[] {
  return [
    ...new Map(
      seeded.map(({ sessionToken, app }) => [
        sessionToken,
        { sessionToken: sha256Hex(sessionToken), app },
      ]),
    ).values(),
  ];
}

describe(seedQaUsers, () => {
  let qaTenants: TQaTenant[];
  let ownerId: string;
  let ownerSession: TSessionRow;

  beforeEach(async () => {
    ({ userId: ownerId } = await insertTestMember(
      db(),
      tenant().id,
      MOCK_OWNER_EMAIL,
    ));
    await mockMembership(db(), { userId: ownerId, tenantId: otherTenant().id });
    const owner = firstRowOrThrow(
      await db()
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, ownerId)),
      'owner',
    );
    qaTenants = [tenant(), otherTenant()].map((qaTenant) => ({
      tenant: qaTenant,
      owner,
      ownerEmail: MOCK_OWNER_EMAIL,
    }));
    const { sessionToken, app } = await insertTestSession(db(), ownerId);
    ownerSession = { sessionToken, app };
  });

  describe('on a first run', () => {
    let seeded: TSeededSession[];

    beforeEach(async () => {
      seeded = await seedQaUsers(qaTenants);
    });

    it('stores each printed token as a session for its app, keyed by its hash', async () => {
      const rows = await db()
        .select({
          sessionToken: schema.sessions.sessionToken,
          app: schema.sessions.app,
        })
        .from(schema.sessions);

      expect(byToken(rows)).toEqual(
        byToken([ownerSession, ...storedRows(seeded)]),
      );
    });

    it('prints one platform token for a shared owner against each tenant', () => {
      const ownerRows = seeded.filter(
        ({ email }) => email === MOCK_OWNER_EMAIL,
      );
      const [first] = ownerRows;

      expect(ownerRows).toEqual(
        [tenant(), otherTenant()].map(({ primaryDomain }) => ({
          email: MOCK_OWNER_EMAIL,
          app: AUTH_APP.PLATFORM,
          tenant: primaryDomain,
          sessionToken: first?.sessionToken,
        })),
      );
    });

    it("keeps the owner's other sessions", async () => {
      const rows = await db()
        .select({
          sessionToken: schema.sessions.sessionToken,
          app: schema.sessions.app,
        })
        .from(schema.sessions)
        .where(eq(schema.sessions.userId, ownerId));

      expect(byToken(rows)).toEqual(
        byToken([
          ownerSession,
          ...storedRows(
            seeded.filter(({ email }) => email === MOCK_OWNER_EMAIL),
          ),
        ]),
      );
    });

    it('creates no owner membership', async () => {
      const owners = await db()
        .select()
        .from(schema.memberships)
        .where(eq(schema.memberships.role, MEMBERSHIP_ROLE.OWNER));

      expect(owners).toHaveLength(qaTenants.length);
    });
  });

  describe('when it has already run', () => {
    beforeEach(async () => {
      await seedQaUsers(qaTenants);
    });

    it('leaves one user per QA role and replaces each QA user session', async () => {
      const second = await seedQaUsers(qaTenants);

      const qaEmails = listQaUsers([tenant(), otherTenant()]).map(
        ({ email }) => email,
      );
      const users = await db().select().from(schema.users);
      const rows = await db()
        .select({
          sessionToken: schema.sessions.sessionToken,
          app: schema.sessions.app,
        })
        .from(schema.sessions)
        .where(ne(schema.sessions.userId, ownerId));
      expect(users).toHaveLength(qaEmails.length + 1);
      expect(byToken(rows)).toEqual(
        byToken(
          storedRows(second.filter(({ email }) => qaEmails.includes(email))),
        ),
      );
    });

    it('grants each operator role and each tenant role once', async () => {
      await seedQaUsers(qaTenants);

      const admins = await db().select().from(schema.admins);
      const memberships = await db().select().from(schema.memberships);
      expect(admins.length + memberships.length).toBe(
        listQaUsers([tenant(), otherTenant()]).length + qaTenants.length,
      );
    });
  });

  describe('with a Postgres QA tenant', () => {
    let postgresQaTenant: TQaTenant;

    beforeEach(async () => {
      postgresQaTenant = await insertTestQaTenant(
        db(),
        postgresTenant(),
        MOCK_POSTGRES_OWNER_EMAIL,
      );
    });

    it('signs in its owner and an editor on the platform', async () => {
      const seeded = await seedQaUsers(qaTenants, postgresQaTenant);

      const [editor] = listQaUsers([], postgresTenant()).filter(
        ({ grant }) => 'tenantId' in grant,
      );
      expect(
        seeded
          .filter(
            ({ tenant: domain }) => domain === postgresTenant().primaryDomain,
          )
          .map(({ email, app }) => ({ email, app })),
      ).toEqual([
        { email: editor?.email, app: AUTH_APP.PLATFORM },
        { email: MOCK_POSTGRES_OWNER_EMAIL, app: AUTH_APP.PLATFORM },
      ]);
    });

    it('leaves one owner and one editor on it when run twice', async () => {
      await seedQaUsers(qaTenants, postgresQaTenant);
      await seedQaUsers(qaTenants, postgresQaTenant);

      const roles = await db()
        .select({ role: schema.memberships.role })
        .from(schema.memberships)
        .where(eq(schema.memberships.tenantId, postgresTenant().id));
      expect(roles.map(({ role }) => role).sort()).toEqual(
        [MEMBERSHIP_ROLE.EDITOR, MEMBERSHIP_ROLE.OWNER].sort(),
      );
    });
  });
});
