import { hasLength } from '@shinefold/utils/primitives';

import { assertDevelopmentDatabase } from '../lib/development-database';
import { requireEnv } from '../lib/require-env';
import { runIfEntrypoint } from '../lib/run-if-entrypoint';

import { resolveQaTenant } from './resolve-qa-tenant';
import { seedQaUsers } from './seed-qa-users';

const TOOL = 'seed-qa-users';
const TENANT_FLAG = '--tenant=';

function readTenantDomains(argv: string[]): string[] {
  const domains = argv
    .filter((arg) => arg.startsWith(TENANT_FLAG))
    .map((arg) => arg.slice(TENANT_FLAG.length));
  if (!hasLength(domains)) {
    throw new Error(`${TOOL}: pass each QA tenant as ${TENANT_FLAG}<domain>.`);
  }
  return domains;
}

async function main(): Promise<void> {
  assertDevelopmentDatabase(
    TOOL,
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  const qaTenants = await Promise.all(
    readTenantDomains(process.argv.slice(2)).map(resolveQaTenant),
  );

  console.table(await seedQaUsers(qaTenants));
}

runIfEntrypoint(import.meta.url, main, TOOL);
