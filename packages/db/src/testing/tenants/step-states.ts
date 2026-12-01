import {
  TENANT_PROVISIONING_STEP,
  TENANT_PROVISIONING_STEP_STATUS,
} from '@shinefold/db/constants';
import type { TTenantProvisioningState } from '@shinefold/db/schema/tenants';
import { MOCK_IDLE_PROVISIONING_STEPS } from '@shinefold/db/testing/tenants/idle-steps';

export const MOCK_RUNNING_STEP = {
  status: TENANT_PROVISIONING_STEP_STATUS.RUNNING,
};
export const MOCK_DONE_STEP = { status: TENANT_PROVISIONING_STEP_STATUS.DONE };
export const MOCK_FAILED_STEP = {
  status: TENANT_PROVISIONING_STEP_STATUS.FAILED,
};

export const MOCK_POSTGRES_STEPS_DONE = {
  [TENANT_PROVISIONING_STEP.MAP_DOMAIN]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.SEED_CONTENT]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.VERIFY_CONTENT]: MOCK_DONE_STEP,
};

export const MOCK_SANITY_STEPS_DONE = {
  ...MOCK_POSTGRES_STEPS_DONE,
  [TENANT_PROVISIONING_STEP.SANITY_PROJECT]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.PERSIST_TOKEN]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.CREATE_WEBHOOK]: MOCK_DONE_STEP,
};

export function provisioningStepsWith(
  overrides: Partial<TTenantProvisioningState>,
): TTenantProvisioningState {
  return { ...MOCK_IDLE_PROVISIONING_STEPS, ...overrides };
}
