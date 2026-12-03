import { loadDeprovisionEnv } from '../deprovision-tenant/lib/env';
import { assertDevelopmentDatabase } from '../lib/development-database';
import { requireEnv } from '../lib/require-env';

import { SEED_QA_USERS_TOOL as TOOL } from './qa-users';
import { removeQaSite } from './remove-qa-site';
import type { TSeededSession } from './seed-qa-users';
import { seedSitelessQaUser } from './seed-siteless-qa-user';

export async function resetSitelessQaSession(): Promise<TSeededSession> {
  assertDevelopmentDatabase(
    TOOL,
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  return seedSitelessQaUser((tenant) =>
    removeQaSite(tenant, loadDeprovisionEnv(false)),
  );
}

export async function resetSitelessQaUser(): Promise<string> {
  const { sessionToken } = await resetSitelessQaSession();
  return sessionToken;
}
