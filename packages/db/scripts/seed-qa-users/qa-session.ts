import type { TAuthApp } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { DAY_MS } from '@shinefold/db/constants';
import { deleteUserSessions } from '@shinefold/db/queries/users';
import { sessions } from '@shinefold/db/schema/auth';
import { sha256Hex } from '@shinefold/utils/hash';

// Matches Auth.js's default session maxAge.
const QA_SESSION_LIFETIME_MS = 30 * DAY_MS;

export async function createQaSession(
  userId: string,
  app: TAuthApp,
): Promise<string> {
  const sessionToken = crypto.randomUUID();

  await getDb()
    .insert(sessions)
    .values({
      sessionToken: sha256Hex(sessionToken),
      userId,
      app,
      expires: new Date(Date.now() + QA_SESSION_LIFETIME_MS),
    });

  return sessionToken;
}

export async function replaceQaSession(
  userId: string,
  app: TAuthApp,
): Promise<string> {
  await deleteUserSessions(userId);
  return createQaSession(userId, app);
}
