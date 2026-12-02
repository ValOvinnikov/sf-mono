import type { TMaybeUndefined, TOutcome } from '@shinefold/config';
import {
  PROVISIONING_STATE,
  TENANT_DETAILS_UPDATE_OUTCOME,
  TENANT_PROVISIONING_STEP,
  TENANT_PROVISIONING_STEP_STATUS,
  type TTenantProvisioningStep,
} from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { deriveProvisioningState } from '@shinefold/db/utils/derive-provisioning-state/derive-provisioning-state';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  changesProvisionedTenantDetails,
  type TTenantDetailsFields,
} from './tenant-details-fields';

const OUTCOME = TENANT_DETAILS_UPDATE_OUTCOME;

export type TProvisioningRefusal =
  | TOutcome<typeof OUTCOME.PROVISIONING_STARTED>
  | {
      outcome: typeof OUTCOME.DOMAIN_LOCKED;
      blockingStep: TTenantProvisioningStep;
    };

// Only primaryDomain is baked into an external resource (`MAP_DOMAIN`), so only it locks.
function isDomainLocked(details: TTenantDetailsFields, existing: TTenant) {
  return (
    details.primaryDomain !== existing.primaryDomain &&
    existing.provisioningSteps?.[TENANT_PROVISIONING_STEP.MAP_DOMAIN]
      ?.status === TENANT_PROVISIONING_STEP_STATUS.DONE
  );
}

export function provisioningRefusal(
  details: TTenantDetailsFields,
  existing: TTenant,
): TMaybeUndefined<TProvisioningRefusal> {
  const state = deriveProvisioningState(
    existing.contentSource,
    existing.provisioningStatus,
    existing.provisioningSteps,
  );

  if (
    state === PROVISIONING_STATE.RUNNING ||
    (state === PROVISIONING_STATE.SUCCEEDED &&
      changesProvisionedTenantDetails(details, existing))
  ) {
    return toOutcome(OUTCOME.PROVISIONING_STARTED);
  }

  if (
    state === PROVISIONING_STATE.FAILED &&
    isDomainLocked(details, existing)
  ) {
    return {
      outcome: OUTCOME.DOMAIN_LOCKED,
      blockingStep: TENANT_PROVISIONING_STEP.MAP_DOMAIN,
    };
  }

  return undefined;
}
