import { getDb } from '@shinefold/db/client';
import {
  findUserByEmail,
  userPersonalColumns,
} from '@shinefold/db/queries/users';
import { users, type TUser } from '@shinefold/db/schema/auth';

export async function upsertQaUser(email: string): Promise<TUser> {
  const existing = await findUserByEmail(email);
  if (existing) return existing;

  const [created] = await getDb()
    .insert(users)
    .values({ ...userPersonalColumns({ email }), emailVerified: new Date() })
    .returning();
  if (!created) {
    throw new Error(`seed-qa-users: inserting "${email}" returned no row.`);
  }
  return created;
}
