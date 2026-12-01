import type { TMaybeNull } from '@shinefold/config';
import {
  PROVISIONING_STATE,
  PROVISIONING_STEPS_BY_CONTENT_SOURCE,
  TENANT_PROVISIONING_STATUS,
  TENANT_PROVISIONING_STEP_STATUS,
  type TContentSource,
  type TProvisioningState,
  type TTenantProvisioningStatus,
} from '@shinefold/db/constants';
import type { TTenantProvisioningState } from '@shinefold/db/schema/tenants';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';

// A dispatched workflow reports every step IDLE until its runner starts, so
// the PROVISIONING column, not the steps map, is the only RUNNING signal then.
export function deriveProvisioningState(
  contentSource: TContentSource,
  provisioningStatus: TMaybeNull<TTenantProvisioningStatus>,
  steps: TMaybeNull<TTenantProvisioningState>,
): TProvisioningState {
  if (provisioningStatus === TENANT_PROVISIONING_STATUS.PROVISIONING) {
    return PROVISIONING_STATE.RUNNING;
  }

  const stepStates = PROVISIONING_STEPS_BY_CONTENT_SOURCE[
    contentSource
  ].flatMap((step) => {
    const state = steps?.[step];
    return isUndefined(state) ? [] : [state];
  });

  if (
    !hasLength(stepStates) ||
    stepStates.every(
      (step) => step.status === TENANT_PROVISIONING_STEP_STATUS.IDLE,
    )
  ) {
    return PROVISIONING_STATE.IDLE;
  }

  if (
    stepStates.some(
      (step) => step.status === TENANT_PROVISIONING_STEP_STATUS.FAILED,
    )
  ) {
    return PROVISIONING_STATE.FAILED;
  }

  if (
    stepStates.every(
      (step) => step.status === TENANT_PROVISIONING_STEP_STATUS.DONE,
    )
  ) {
    return PROVISIONING_STATE.SUCCEEDED;
  }

  return PROVISIONING_STATE.RUNNING;
}
