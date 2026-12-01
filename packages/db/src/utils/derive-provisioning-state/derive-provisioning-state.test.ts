import {
  CONTENT_SOURCE,
  PROVISIONING_STATE,
  TENANT_PROVISIONING_STATUS,
  TENANT_PROVISIONING_STEP,
} from '@shinefold/db/constants';
import { MOCK_IDLE_PROVISIONING_STEPS } from '@shinefold/db/testing/tenants/idle-steps';
import {
  MOCK_DONE_STEP,
  MOCK_FAILED_STEP,
  MOCK_POSTGRES_STEPS_DONE,
  MOCK_RUNNING_STEP,
  provisioningStepsWith,
} from '@shinefold/db/testing/tenants/step-states';

import { deriveProvisioningState } from './derive-provisioning-state';

const { SANITY, POSTGRES } = CONTENT_SOURCE;

const MOCK_SANITY_STEPS_DONE = {
  ...MOCK_POSTGRES_STEPS_DONE,
  [TENANT_PROVISIONING_STEP.SANITY_PROJECT]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.PERSIST_TOKEN]: MOCK_DONE_STEP,
  [TENANT_PROVISIONING_STEP.CREATE_WEBHOOK]: MOCK_DONE_STEP,
};

describe(deriveProvisioningState, () => {
  it.each([
    [
      PROVISIONING_STATE.SUCCEEDED,
      'a Postgres tenant whose domain, content and verify steps are done',
      POSTGRES,
      provisioningStepsWith(MOCK_POSTGRES_STEPS_DONE),
    ],
    [
      PROVISIONING_STATE.SUCCEEDED,
      'a Postgres tenant whose own steps are done beside a failed Sanity step',
      POSTGRES,
      provisioningStepsWith({
        ...MOCK_POSTGRES_STEPS_DONE,
        [TENANT_PROVISIONING_STEP.CREATE_WEBHOOK]: MOCK_FAILED_STEP,
      }),
    ],
    [
      PROVISIONING_STATE.FAILED,
      'a Postgres tenant with one of its steps failed',
      POSTGRES,
      provisioningStepsWith({
        [TENANT_PROVISIONING_STEP.MAP_DOMAIN]: MOCK_DONE_STEP,
        [TENANT_PROVISIONING_STEP.SEED_CONTENT]: MOCK_FAILED_STEP,
      }),
    ],
    [
      PROVISIONING_STATE.IDLE,
      'a Postgres tenant with none of its steps started',
      POSTGRES,
      MOCK_IDLE_PROVISIONING_STEPS,
    ],
    [
      PROVISIONING_STATE.IDLE,
      'a Postgres tenant with no steps recorded',
      POSTGRES,
      null,
    ],
    [
      PROVISIONING_STATE.RUNNING,
      'a Postgres tenant part-way through its steps',
      POSTGRES,
      provisioningStepsWith({
        [TENANT_PROVISIONING_STEP.MAP_DOMAIN]: MOCK_DONE_STEP,
        [TENANT_PROVISIONING_STEP.SEED_CONTENT]: MOCK_RUNNING_STEP,
      }),
    ],
    [
      PROVISIONING_STATE.SUCCEEDED,
      'a Sanity tenant whose six steps are done',
      SANITY,
      provisioningStepsWith(MOCK_SANITY_STEPS_DONE),
    ],
    [
      PROVISIONING_STATE.RUNNING,
      'a Sanity tenant with only the Postgres steps done',
      SANITY,
      provisioningStepsWith(MOCK_POSTGRES_STEPS_DONE),
    ],
    [
      PROVISIONING_STATE.FAILED,
      'a Sanity tenant with a failed Sanity step',
      SANITY,
      provisioningStepsWith({
        ...MOCK_POSTGRES_STEPS_DONE,
        [TENANT_PROVISIONING_STEP.CREATE_WEBHOOK]: MOCK_FAILED_STEP,
      }),
    ],
  ])('reads %s for %s', (expected, _description, contentSource, steps) => {
    expect(
      deriveProvisioningState(
        contentSource,
        TENANT_PROVISIONING_STATUS.READY,
        steps,
      ),
    ).toBe(expected);
  });

  it.each([SANITY, POSTGRES])(
    'reads a %s tenant whose run is dispatched as running',
    (contentSource) => {
      expect(
        deriveProvisioningState(
          contentSource,
          TENANT_PROVISIONING_STATUS.PROVISIONING,
          MOCK_IDLE_PROVISIONING_STEPS,
        ),
      ).toBe(PROVISIONING_STATE.RUNNING);
    },
  );
});
