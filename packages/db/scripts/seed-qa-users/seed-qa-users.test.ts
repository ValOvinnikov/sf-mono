import { faker } from '@faker-js/faker';
import { AUTH_APP } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { firstRowOrThrow } from '@shinefold/db/testing/first-row-or-throw';
import { insertTestMember } from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { insertTestSession } from '@shinefold/db/testing/sessions/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sha256Hex } from '@shinefold/utils/hash';
import { eq, ne } from 'drizzle-orm';

import { listQaUsers } from './qa-users';
import type { TQaTenant } from './resolve-qa-tenant';
import { seedQaUsers, type TSeededSession } from './seed-qa-users';

vi.mock('@shinefold/db/client');

faker.seed(8294);

const MOCK_OWNER_EMAIL = faker.internet.email().toLowerCase();

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.users);
});

describe(seedQaUsers, () => {
  let qaTenant: TQaTenant;
  let ownerSessionHash: string;

  beforeEach(async () => {
    const { userId } = await insertTestMember(
      db(),
      tenant().id,
      MOCK_OWNER_EMAIL,
    );
    const owner = firstRowOrThrow(
      await db().select().from(schema.users).where(eq(schema.users.id, userId)),
      'owner',
    );
    qaTenant = { tenant: tenant(), owner, ownerEmail: MOCK_OWNER_EMAIL };
    ({ sessionToken: ownerSessionHash } = await insertTestSession(
      db(),
      userId,
    ));
  });

  describe('on a first run', () => {
    let seeded: TSeededSession[];

    beforeEach(async () => {
      seeded = await seedQaUsers([qaTenant]);
    });

    it('stores each printed token as one session for its app, keyed by its hash', async () => {
      const rows = await db()
        .select({
          sessionToken: schema.sessions.sessionToken,
          app: schema.sessions.app,
        })
        .from(schema.sessions);
      expect(rows).toEqual(
        expect.arrayContaining(
          seeded.map(({ sessionToken, app }) => ({
            sessionToken: sha256Hex(sessionToken),
            app,
          })),
        ),
      );
    });

    it('adds a platform session for the existing owner and keeps its others', async () => {
      const ownerSessions = await db()
        .select({ sessionToken: schema.sessions.sessionToken })
        .from(schema.sessions)
        .where(eq(schema.sessions.userId, qaTenant.owner.id));
      const ownerSeeds = seeded
        .filter(({ email }) => email === MOCK_OWNER_EMAIL)
        .map(({ app, sessionToken }) => ({
          app,
          sessionToken: sha256Hex(sessionToken),
        }));
      expect(ownerSeeds).toEqual([
        { app: AUTH_APP.PLATFORM, sessionToken: expect.any(String) },
      ]);
      expect(
        ownerSessions.map(({ sessionToken }) => sessionToken).sort(),
      ).toEqual(
        [
          ownerSessionHash,
          ...ownerSeeds.map(({ sessionToken }) => sessionToken),
        ].sort(),
      );
    });

    it('creates no owner membership', async () => {
      const owners = await db()
        .select()
        .from(schema.memberships)
        .where(eq(schema.memberships.role, MEMBERSHIP_ROLE.OWNER));
      expect(owners).toHaveLength(1);
    });
  });

  describe('when it has already run', () => {
    beforeEach(async () => {
      await seedQaUsers([qaTenant]);
    });

    it('leaves one user per QA role and replaces each QA user session', async () => {
      const second = await seedQaUsers([qaTenant]);

      const qaEmails = listQaUsers([tenant()]).map(({ email }) => email);
      const qaSessions = second.filter(({ email }) => qaEmails.includes(email));
      const users = await db().select().from(schema.users);
      expect(users).toHaveLength(qaEmails.length + 1);
      const sessions = await db()
        .select({ sessionToken: schema.sessions.sessionToken })
        .from(schema.sessions)
        .where(ne(schema.sessions.userId, qaTenant.owner.id));
      expect(sessions.map(({ sessionToken }) => sessionToken).sort()).toEqual(
        qaSessions.map(({ sessionToken }) => sha256Hex(sessionToken)).sort(),
      );
    });

    it('grants each operator role and each tenant role once', async () => {
      await seedQaUsers([qaTenant]);

      const admins = await db().select().from(schema.admins);
      const memberships = await db().select().from(schema.memberships);
      expect(admins.length + memberships.length).toBe(
        listQaUsers([tenant()]).length + 1,
      );
    });
  });
});
