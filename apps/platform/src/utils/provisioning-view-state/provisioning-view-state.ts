import {
  classifyProvisioningError,
  type TProvisioningErrorKind,
} from '@platform/utils/provisioning-error/provisioning-error';
import {
  findFailedStep,
  stepStatusesFor,
  stepUpdatedAtFor,
} from '@platform/utils/run-steps/run-steps';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import {
  PROVISIONING_STEPS_BY_CONTENT_SOURCE,
  TENANT_PROVISIONING_STATUS,
  TENANT_PROVISIONING_STEP,
  TENANT_PROVISIONING_STEP_STATUS,
  type TContentSource,
  type TCoreProvisioningStep,
  type TElevateTenantOwnerOutcome,
  type TTenantProvisioningStatus,
  type TTenantProvisioningStepStatus,
} from '@shinefold/db/constants';
import type {
  TProvisioningRun,
  TTenantProvisioningState,
} from '@shinefold/db/schema/tenants';
import { isUndefined } from '@shinefold/utils/primitives';

const OVERALL_STATUS_PRIORITY: TTenantProvisioningStepStatus[] = [
  TENANT_PROVISIONING_STEP_STATUS.FAILED,
  TENANT_PROVISIONING_STEP_STATUS.RUNNING,
  TENANT_PROVISIONING_STEP_STATUS.IDLE,
  TENANT_PROVISIONING_STEP_STATUS.DONE,
];

export type TProvisioningViewState = {
  stepKeys: readonly TCoreProvisioningStep[];
  stepStatuses: TTenantProvisioningStepStatus[];
  displayStepStatuses: TTenantProvisioningStepStatus[];
  stepUpdatedAt: TMaybeUndefined<string>[];
  provisioningRun: TMaybeUndefined<TProvisioningRun>;
  allIdle: boolean;
  isProvisioningRunning: boolean;
  isAwaitingRunner: boolean;
  isOverallFailed: boolean;
  displayOverallStatus: TTenantProvisioningStepStatus;
  failedStepError: TMaybeUndefined<string>;
  errorKind: TMaybeUndefined<TProvisioningErrorKind>;
  ownerElevationOutcome: TMaybeUndefined<TElevateTenantOwnerOutcome>;
};

export const provisioningViewState = (
  contentSource: TContentSource,
  provisioningSteps: TMaybeNull<TTenantProvisioningState>,
  provisioningStatus: TMaybeNull<TTenantProvisioningStatus>,
): TProvisioningViewState => {
  const stepKeys = PROVISIONING_STEPS_BY_CONTENT_SOURCE[contentSource];
  const stepStatuses = stepStatusesFor(provisioningSteps, stepKeys);
  const provisioningRun = provisioningSteps?.run;
  const isProvisioningRunning =
    provisioningStatus === TENANT_PROVISIONING_STATUS.PROVISIONING;
  const overallStepStatus =
    OVERALL_STATUS_PRIORITY.find((candidate) =>
      stepStatuses.includes(candidate),
    ) ?? TENANT_PROVISIONING_STEP_STATUS.IDLE;
  const isOverallFailed =
    overallStepStatus === TENANT_PROVISIONING_STEP_STATUS.FAILED &&
    provisioningStatus === TENANT_PROVISIONING_STATUS.FAILED;
  const failedStep = isOverallFailed
    ? findFailedStep(stepStatuses, stepKeys)
    : undefined;
  const failedStepError = failedStep
    ? provisioningSteps?.[failedStep]?.error
    : undefined;

  return {
    stepKeys,
    stepStatuses,
    // A retry keeps the previous run's FAILED entries until the runner reaches them again.
    displayStepStatuses: isProvisioningRunning
      ? stepStatuses.map((status) =>
          status === TENANT_PROVISIONING_STEP_STATUS.FAILED
            ? TENANT_PROVISIONING_STEP_STATUS.IDLE
            : status,
        )
      : stepStatuses,
    stepUpdatedAt: stepUpdatedAtFor(provisioningSteps, stepKeys),
    provisioningRun,
    allIdle: stepStatuses.every(
      (status) => status === TENANT_PROVISIONING_STEP_STATUS.IDLE,
    ),
    isProvisioningRunning,
    // The runner's start replaces the whole run entry, dropping the admission stamp.
    isAwaitingRunner:
      isProvisioningRunning && !isUndefined(provisioningRun?.admittedAt),
    isOverallFailed,
    displayOverallStatus: isProvisioningRunning
      ? TENANT_PROVISIONING_STEP_STATUS.RUNNING
      : overallStepStatus,
    failedStepError,
    errorKind: isOverallFailed
      ? classifyProvisioningError(failedStepError)
      : undefined,
    ownerElevationOutcome:
      provisioningSteps?.[TENANT_PROVISIONING_STEP.OWNER_ELEVATION]?.detail,
  };
};
