import type { TTenant } from '@shinefold/db/schema/tenants';

import { grantQaUser } from './grant-qa-user';
import { listQaUsers, type TQaUser } from './qa-users';
import { replaceQaSession } from './replace-qa-session';
import { upsertQaUser } from './upsert-qa-user';

export type TSeededQaUser = TQaUser & { sessionToken: string };

export async function seedQaUsers(
  tenants: TTenant[],
): Promise<TSeededQaUser[]> {
  const seeded: TSeededQaUser[] = [];

  for (const qaUser of listQaUsers(tenants)) {
    const { id } = await upsertQaUser(qaUser.email);
    await grantQaUser(id, qaUser.grant);
    const sessionToken = await replaceQaSession(id, qaUser.app);
    seeded.push({ ...qaUser, sessionToken });
  }

  return seeded;
}
