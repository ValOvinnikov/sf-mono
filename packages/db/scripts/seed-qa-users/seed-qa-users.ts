import { AUTH_APP, type TAuthApp } from '@shinefold/config/constants';

import { grantQaUser } from './grant-qa-user';
import { createQaSession, replaceQaSession } from './qa-session';
import { listQaUsers } from './qa-users';
import type { TQaTenant } from './resolve-qa-tenant';
import { upsertQaUser } from './upsert-qa-user';

export type TSeededSession = {
  email: string;
  app: TAuthApp;
  sessionToken: string;
};

// An owner is a real account, so its other sessions are kept rather than replaced.
export async function seedQaUsers(
  qaTenants: TQaTenant[],
): Promise<TSeededSession[]> {
  const seeded: TSeededSession[] = [];

  for (const { email, app, grant } of listQaUsers(
    qaTenants.map(({ tenant }) => tenant),
  )) {
    const { id } = await upsertQaUser(email);
    await grantQaUser(id, grant);
    seeded.push({ email, app, sessionToken: await replaceQaSession(id, app) });
  }

  for (const { owner, ownerEmail } of qaTenants) {
    seeded.push({
      email: ownerEmail,
      app: AUTH_APP.PLATFORM,
      sessionToken: await createQaSession(owner.id, AUTH_APP.PLATFORM),
    });
  }

  return seeded;
}
