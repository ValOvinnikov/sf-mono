import * as schema from '@shinefold/db/schema';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sha256Hex } from '@shinefold/utils/hash';

import { listQaUsers } from './qa-users';
import { seedQaUsers } from './seed-qa-users';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.admins);
  await db().delete(schema.users);
});

describe(seedQaUsers, () => {
  it('stores each user one session for its app, keyed by the hash of the printed token', async () => {
    const seeded = await seedQaUsers([tenant()]);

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
    expect(rows).toHaveLength(seeded.length);
  });

  describe('when it has already run', () => {
    beforeEach(async () => {
      await seedQaUsers([tenant()]);
    });

    it('leaves one user per role and replaces each session', async () => {
      const second = await seedQaUsers([tenant()]);

      const users = await db().select().from(schema.users);
      const sessions = await db().select().from(schema.sessions);
      expect(users).toHaveLength(listQaUsers([tenant()]).length);
      expect(sessions.map(({ sessionToken }) => sessionToken).sort()).toEqual(
        second.map(({ sessionToken }) => sha256Hex(sessionToken)).sort(),
      );
    });

    it('grants each operator role and each tenant role once', async () => {
      await seedQaUsers([tenant()]);

      const admins = await db().select().from(schema.admins);
      const memberships = await db().select().from(schema.memberships);
      expect(admins.length + memberships.length).toBe(
        listQaUsers([tenant()]).length,
      );
    });
  });
});
