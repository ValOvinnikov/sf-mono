import { CONTENT_SOURCE, TENANT_STATUS } from '@shinefold/db/constants';
import { getTenantById } from '@shinefold/db/queries/tenants/get-tenant-by-id';
import { setTenantContentSource } from '@shinefold/db/queries/tenants/set-tenant-content-source';
import { isOneOf } from '@shinefold/utils/primitives';

import { parseFlagValue, readRequiredTenantId } from '../lib/cli-flags';
import { assertDevelopmentDatabase } from '../lib/development-database';
import { requireEnv } from '../lib/require-env';
import { runIfEntrypoint } from '../lib/run-if-entrypoint';

const TOOL = 'set-content-source';
const SOURCE_FLAG = '--source=';
const CONTENT_SOURCES = Object.values(CONTENT_SOURCE);

export async function runSetContentSource(argv: string[]): Promise<void> {
  assertDevelopmentDatabase(
    TOOL,
    requireEnv(TOOL, 'DATABASE_URL'),
    requireEnv(TOOL, 'DEVELOPMENT_DB_HOST'),
  );

  const tenantId = readRequiredTenantId(argv, TOOL);
  const source = parseFlagValue(argv, SOURCE_FLAG);
  if (!isOneOf(CONTENT_SOURCES, source)) {
    throw new Error(
      `${TOOL}: ${SOURCE_FLAG}"${source ?? ''}" is not one of ${CONTENT_SOURCES.join(', ')}; nothing was written.`,
    );
  }

  const tenant = await getTenantById(tenantId);
  if (!tenant || tenant.status === TENANT_STATUS.ARCHIVED) {
    throw new Error(
      `${TOOL}: no live tenant with id "${tenantId}"; nothing was written.`,
    );
  }

  await setTenantContentSource(tenant.id, source);
  console.warn(
    `${TOOL}: tenant "${tenant.id}" ("${tenant.name}") is now on ${source}.`,
  );
}

runIfEntrypoint(
  import.meta.url,
  () => runSetContentSource(process.argv.slice(2)),
  TOOL,
);
