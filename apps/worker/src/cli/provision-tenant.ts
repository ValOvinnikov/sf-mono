import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { ERROR_CODE } from '@shinefold/config/constants';
import { TENANT_PROVISIONING_STATUS } from '@shinefold/db/constants';
import {
  beginTenantProvisioning,
  setTenantProvisioningStatus,
} from '@shinefold/db/queries/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import {
  PROVISION_CLI_RESULT,
  PROVISIONING_LOG,
  type TProvisionCliResult,
} from '@worker/constants/provisioning';
import { logger } from '@worker/utils/logger/logger';
import { runProvisioningSequence } from '@worker/workflows/provisioning-sequence';

type TProvisionCliOutcome = {
  result: TProvisionCliResult;
  needsOwnerAccess: boolean;
};

export async function provisionTenantOnce(
  tenantId: string,
): Promise<TProvisionCliOutcome> {
  const began = await beginTenantProvisioning(tenantId);
  if (!began.ok) {
    if (began.error === ERROR_CODE.DB_ALREADY_PROVISIONING) {
      return {
        result: PROVISION_CLI_RESULT.ALREADY_IN_PROGRESS,
        needsOwnerAccess: false,
      };
    }
    if (began.error === ERROR_CODE.DB_NOT_FOUND) {
      return {
        result: PROVISION_CLI_RESULT.NOT_FOUND,
        needsOwnerAccess: false,
      };
    }
    throw new Error(`beginTenantProvisioning failed: ${began.error}`);
  }

  const ctx = { runId: `cli-${randomUUID()}`, isOneShot: true };
  try {
    const outcome = await runProvisioningSequence(tenantId, ctx);
    if (!outcome.ok) {
      return { result: PROVISION_CLI_RESULT.FAILED, needsOwnerAccess: false };
    }
    return {
      result: PROVISION_CLI_RESULT.SUCCEEDED,
      needsOwnerAccess: !isPostgresContentSource(
        began.data.tenant.contentSource,
      ),
    };
  } catch (error) {
    await setTenantProvisioningStatus(
      tenantId,
      TENANT_PROVISIONING_STATUS.FAILED,
    );
    throw error;
  }
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { 'tenant-id': { type: 'string' } },
  });
  const tenantId = values['tenant-id'];
  if (!tenantId) {
    logger.error(PROVISIONING_LOG.CLI_MISSING_TENANT_ID, {});
    process.exitCode = 1;
    return;
  }

  try {
    const { result, needsOwnerAccess } = await provisionTenantOnce(tenantId);
    logger.info(PROVISIONING_LOG.CLI_FINISHED, { tenantId, result });
    if (result !== PROVISION_CLI_RESULT.SUCCEEDED) {
      process.exitCode = 1;
    } else if (needsOwnerAccess) {
      logger.warn(PROVISIONING_LOG.CLI_OWNER_ACCESS_NOT_STARTED, { tenantId });
    }
  } catch (error) {
    logger.error(PROVISIONING_LOG.CLI_FAILED, {
      tenantId,
      error: sanitizeLogMessage(error),
    });
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  void main();
}
