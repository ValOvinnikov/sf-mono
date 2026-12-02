import { isQaFixture, QA_FIXTURE } from '@shinefold/config/constants';
import { getTenantByDomain } from '@shinefold/db/queries/tenant-domains/get-tenant-by-domain';

import { parseFlagValue } from '../lib/cli-flags';
import { assertDevelopmentDatabase } from '../lib/development-database';
import { requireEnv } from '../lib/require-env';
import { runIfEntrypoint } from '../lib/run-if-entrypoint';

import { seedQaTenant } from './seed-qa-tenant';

const TOOL = 'seed-qa-tenant';
const FIXTURE_FLAG = '--fixture=';
const TENANT_FLAG = '--tenant=';

export async function runSeedQaTenant(argv: string[]): Promise<void> {
  assertDevelopmentDatabase(
    TOOL,
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  const fixture = parseFlagValue(argv, FIXTURE_FLAG);
  if (!fixture || !isQaFixture(fixture)) {
    throw new Error(
      `${TOOL}: ${FIXTURE_FLAG} must be one of ${Object.values(QA_FIXTURE).join(', ')}; nothing was written.`,
    );
  }

  const domain = parseFlagValue(argv, TENANT_FLAG) ?? '';
  const tenant = await getTenantByDomain(domain);
  if (!tenant) {
    throw new Error(
      `${TOOL}: no tenant serves "${domain}"; nothing was written.`,
    );
  }

  const count = await seedQaTenant({
    tenant,
    fixture,
    publishedAt: new Date().toISOString(),
  });
  console.warn(`${TOOL}: seeded ${count} ${fixture} documents into ${domain}.`);
}

runIfEntrypoint(
  import.meta.url,
  () => runSeedQaTenant(process.argv.slice(2)),
  TOOL,
);
