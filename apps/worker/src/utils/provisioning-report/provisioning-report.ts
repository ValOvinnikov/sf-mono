import {
  AUDIT_TARGET_TYPE,
  type TAuditAction,
  WORKER_AUDIT_ACTOR_ID,
} from '@shinefold/config/constants';
import {
  PROVISIONING_STEPS_BY_CONTENT_SOURCE,
  TENANT_PROVISIONING_STEP_STATUS,
  type TTenantProvisioningStep,
  type TTenantProvisioningStepStatus,
} from '@shinefold/db/constants';
import { insertAuditEvent } from '@shinefold/db/queries/audit-events';
import {
  finishProvisioningRun,
  startProvisioningRun,
  updateProvisioningStep,
} from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { sanitizeLogMessage } from '@shinefold/insight';
import { isUndefined } from '@shinefold/utils/primitives';
import {
  PROVISIONING_AUDIT_VIA,
  PROVISIONING_LOG,
} from '@worker/constants/provisioning';
import { logger } from '@worker/utils/logger/logger';
import { overallStatusFor } from '@worker/utils/overall-provisioning-status/overall-provisioning-status';

export async function reportStep(input: {
  tenantId: string;
  step: TTenantProvisioningStep;
  status: TTenantProvisioningStepStatus;
  error?: string;
}): Promise<void> {
  const { tenantId, step, status, error } = input;
  const provisioningStatus = overallStatusFor(step, status);

  const result = await updateProvisioningStep({
    tenantId,
    step,
    status,
    ...(isUndefined(error) ? {} : { error }),
    ...(isUndefined(provisioningStatus) ? {} : { provisioningStatus }),
  });

  if (!result.ok) {
    logger.error(PROVISIONING_LOG.REPORT_STEP_FAILED, {
      tenantId,
      step,
      status,
      error: result.error,
    });
  }
}

export async function reportRunStart(tenantId: string): Promise<void> {
  const result = await startProvisioningRun({ tenantId });
  if (!result.ok) {
    logger.error(PROVISIONING_LOG.REPORT_RUN_START_FAILED, {
      tenantId,
      error: result.error,
    });
  }
}

export async function reportRunFinish(tenantId: string): Promise<void> {
  const result = await finishProvisioningRun({ tenantId });
  if (!result.ok) {
    logger.error(PROVISIONING_LOG.REPORT_RUN_FINISH_FAILED, {
      tenantId,
      error: result.error,
    });
  }
}

export async function insertWorkerAuditEvent(input: {
  tenantId: string;
  action: TAuditAction;
  details: Record<string, unknown>;
}): Promise<void> {
  const { tenantId, action, details } = input;
  try {
    await insertAuditEvent({
      actorId: WORKER_AUDIT_ACTOR_ID,
      action,
      targetType: AUDIT_TARGET_TYPE.TENANT,
      targetId: tenantId,
      details,
    });
  } catch (error) {
    logger.error(PROVISIONING_LOG.AUDIT_EVENT_FAILED, {
      tenantId,
      action,
      error: sanitizeLogMessage(error),
    });
  }
}

export async function recordProvisioningAuditEvent(input: {
  tenantId: string;
  action: TAuditAction;
  runId: string;
  failedStep?: TTenantProvisioningStep;
}): Promise<void> {
  const { tenantId, action, runId, failedStep } = input;
  await insertWorkerAuditEvent({
    tenantId,
    action,
    details: {
      via: PROVISIONING_AUDIT_VIA,
      runId,
      ...(isUndefined(failedStep) ? {} : { step: failedStep }),
    },
  });
}

export async function markRunNotStarted(
  tenant: Pick<TTenant, 'id' | 'contentSource'>,
): Promise<void> {
  const { id: tenantId, contentSource } = tenant;
  const [firstStep] = PROVISIONING_STEPS_BY_CONTENT_SOURCE[contentSource];
  await reportStep({
    tenantId,
    step: firstStep,
    status: TENANT_PROVISIONING_STEP_STATUS.FAILED,
    error: 'The provisioning run could not be started.',
  });
  await reportRunFinish(tenantId);
}
