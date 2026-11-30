import { getTenantByDomain } from '@shinefold/db/queries/tenant-domains';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { hasLength } from '@shinefold/utils/primitives';

import { requireEnv } from '../lib/require-env';
import { runIfEntrypoint } from '../lib/run-if-entrypoint';

import { assertDevelopmentDatabase } from './development-database';
import { seedQaUsers } from './seed-qa-users';

const TOOL = 'seed-qa-users';
const TENANT_FLAG = '--tenant=';

async function resolveTenants(argv: string[]): Promise<TTenant[]> {
  const domains = argv
    .filter((arg) => arg.startsWith(TENANT_FLAG))
    .map((arg) => arg.slice(TENANT_FLAG.length));
  if (!hasLength(domains)) {
    throw new Error(`${TOOL}: pass each QA tenant as ${TENANT_FLAG}<domain>.`);
  }

  return Promise.all(
    domains.map(async (domain) => {
      const tenant = await getTenantByDomain(domain);
      if (!tenant) {
        throw new Error(
          `${TOOL}: no tenant serves "${domain}"; nothing was written.`,
        );
      }
      return tenant;
    }),
  );
}

async function main(): Promise<void> {
  assertDevelopmentDatabase(
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  const tenants = await resolveTenants(process.argv.slice(2));
  const seeded = await seedQaUsers(tenants);

  console.table(
    seeded.map(({ email, app, sessionToken }) => ({
      email,
      app,
      sessionToken,
    })),
  );
}

runIfEntrypoint(import.meta.url, main, TOOL);
