import { pathToFileURL } from 'node:url';

import { CONTENT_EXPORT_LOG } from '@platform/constants/content-export';
import {
  planContentExport,
  writeContentExport,
} from '@platform/server/content-export/import-content-export';
import {
  openContentExport,
  type TOpenContentExport,
} from '@platform/server/content-export/open-content-export';
import { readImportArguments } from '@platform/server/content-export/read-import-arguments';
import { getPlatformTenant } from '@platform/server/tenants/get-platform-tenant';
import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TLogContext } from '@shinefold/insight';

const refuse = (event: string, context?: TLogContext): void => {
  logger.error(event, context);
  process.exitCode = 1;
};

const runImport = async (
  tenant: TPlatformTenant,
  opened: TOpenContentExport,
  userId: TMaybeUndefined<string>,
): Promise<void> => {
  const plan = await planContentExport(tenant, opened);
  const logContext = { tenantId: tenant.id, ...plan.counts };
  if (!userId) {
    logger.info(CONTENT_EXPORT_LOG.PLANNED, logContext);
    return;
  }

  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    refuse(CONTENT_EXPORT_LOG.UPLOADS_NOT_CONFIGURED, logContext);
    return;
  }
  const { uploaded, kept, refused } = await writeContentExport(
    tenant,
    plan,
    opened,
    { userId, token },
  );
  logger.info(CONTENT_EXPORT_LOG.IMPORTED, {
    ...logContext,
    uploaded,
    kept,
    refused: refused.length,
  });
};

export const runContentExportImport = async (args: string[]): Promise<void> => {
  const parsed = readImportArguments(args);
  if (!parsed) {
    refuse(CONTENT_EXPORT_LOG.ARGUMENTS_INVALID);
    return;
  }
  const { tenantId, file, userId, isDryRun } = parsed;

  const tenant = await getPlatformTenant(tenantId);
  if (!tenant) {
    refuse(CONTENT_EXPORT_LOG.TENANT_NOT_FOUND, { tenantId });
    return;
  }
  if (tenant.contentSource !== CONTENT_SOURCE.POSTGRES) {
    refuse(CONTENT_EXPORT_LOG.TENANT_NOT_ON_POSTGRES, { tenantId });
    return;
  }
  if (userId && !(await queries.admins.getAdminByUserId(userId))) {
    refuse(CONTENT_EXPORT_LOG.OPERATOR_NOT_FOUND, { userId });
    return;
  }

  const opened = await openContentExport(file).catch(() => undefined);
  if (!opened) {
    refuse(CONTENT_EXPORT_LOG.FILE_UNREADABLE, { tenantId });
    return;
  }
  try {
    await runImport(tenant, opened, isDryRun ? undefined : userId);
  } catch (error) {
    refuse(CONTENT_EXPORT_LOG.IMPORT_FAILED, {
      tenantId,
      ...toLoggableError(error),
    });
  } finally {
    await opened.close();
  }
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  void runContentExportImport(process.argv.slice(2));
}
