import { hasLength } from '@shinefold/utils/primitives';

import { loadDeprovisionEnv } from '../deprovision-tenant/lib/env';
import { parseFlagValue } from '../lib/cli-flags';
import { assertDevelopmentDatabase } from '../lib/development-database';
import { requireEnv } from '../lib/require-env';
import { runIfEntrypoint } from '../lib/run-if-entrypoint';

import { removeQaSite } from './remove-qa-site';
import {
  resolvePostgresEditorQaTenant,
  resolveQaTenant,
} from './resolve-qa-tenant';
import { runContentCeilingFill } from './run-content-ceiling-fill';
import { seedQaUsers } from './seed-qa-users';
import { seedSitelessQaUser } from './seed-siteless-qa-user';

const TOOL = 'seed-qa-users';
const TENANT_FLAG = '--tenant=';
const POSTGRES_TENANT_FLAG = '--postgres-tenant=';

function readTenantDomains(argv: string[]): string[] {
  const domains = argv
    .filter((arg) => arg.startsWith(TENANT_FLAG))
    .map((arg) => arg.slice(TENANT_FLAG.length));
  if (!hasLength(domains)) {
    throw new Error(`${TOOL}: pass each QA tenant as ${TENANT_FLAG}<domain>.`);
  }
  return domains;
}

async function seedSessions(argv: string[]): Promise<void> {
  const domains = readTenantDomains(argv);
  const postgresDomain = parseFlagValue(argv, POSTGRES_TENANT_FLAG);
  if (postgresDomain && domains.includes(postgresDomain)) {
    throw new Error(
      `${TOOL}: "${postgresDomain}" is passed as both ${TENANT_FLAG} and ${POSTGRES_TENANT_FLAG}; nothing was written.`,
    );
  }

  const qaTenants = await Promise.all(domains.map(resolveQaTenant));
  const postgresQaTenant = postgresDomain
    ? await resolvePostgresEditorQaTenant(postgresDomain)
    : undefined;

  const siteless = await seedSitelessQaUser((tenant) =>
    removeQaSite(tenant, loadDeprovisionEnv(false)),
  );

  console.table([
    ...(await seedQaUsers(qaTenants, postgresQaTenant)),
    siteless,
  ]);
}

async function main(): Promise<void> {
  assertDevelopmentDatabase(
    TOOL,
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  const argv = process.argv.slice(2);
  if (!(await runContentCeilingFill(argv))) {
    await seedSessions(argv);
  }
}

runIfEntrypoint(import.meta.url, main, TOOL);
