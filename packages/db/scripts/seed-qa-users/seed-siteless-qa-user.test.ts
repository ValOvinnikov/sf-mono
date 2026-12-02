import { AUTH_APP } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { findUserByEmail } from '@shinefold/db/queries/users';
import * as schema from '@shinefold/db/schema';
import {
  insertTestMember,
  mockMembership,
} from '@shinefold/db/testing/memberships/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sha256Hex } from '@shinefold/utils/hash';
import { eq } from 'drizzle-orm';

import { QA_SITELESS_EMAIL } from './qa-users';
import {
  seedSitelessQaUser,
  type TRemoveQaSite,
} from './seed-siteless-qa-user';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const ownedTenant = useTestTenant(db);
const editedTenant = useTestTenant(db);

const removeSite = vi.fn<TRemoveQaSite>();

afterEach(async () => {
  await db().delete(schema.users);
});

async function sitelessUserId(): Promise<string> {
  const user = await findUserByEmail(QA_SITELESS_EMAIL);
  if (!user) throw new Error(QA_SITELESS_EMAIL);
  return user.id;
}

async function storedSessions(userId: string) {
  return db()
    .select({
      sessionToken: schema.sessions.sessionToken,
      app: schema.sessions.app,
    })
    .from(schema.sessions)
    .where(eq(schema.sessions.userId, userId));
}

describe(seedSitelessQaUser, () => {
  it('signs in a platform user who holds no operator role and no site', async () => {
    const { sessionToken } = await seedSitelessQaUser(removeSite);

    const userId = await sitelessUserId();
    const admins = await db()
      .select()
      .from(schema.admins)
      .where(eq(schema.admins.userId, userId));
    const memberships = await db()
      .select()
      .from(schema.memberships)
      .where(eq(schema.memberships.userId, userId));
    expect(admins).toEqual([]);
    expect(memberships).toEqual([]);
    expect(await storedSessions(userId)).toEqual([
      { sessionToken: sha256Hex(sessionToken), app: AUTH_APP.PLATFORM },
    ]);
  });

  it('removes each site the user owns from an earlier run, and no other', async () => {
    const { userId } = await insertTestMember(
      db(),
      ownedTenant().id,
      QA_SITELESS_EMAIL,
    );
    await mockMembership(db(), {
      userId,
      tenantId: editedTenant().id,
      role: MEMBERSHIP_ROLE.EDITOR,
    });

    await seedSitelessQaUser(removeSite);

    expect(removeSite.mock.calls.map(([{ id }]) => id)).toEqual([
      ownedTenant().id,
    ]);
  });

  it('replaces the session an earlier run printed', async () => {
    await seedSitelessQaUser(removeSite);

    const { sessionToken } = await seedSitelessQaUser(removeSite);

    expect(await storedSessions(await sitelessUserId())).toEqual([
      { sessionToken: sha256Hex(sessionToken), app: AUTH_APP.PLATFORM },
    ]);
  });
});
