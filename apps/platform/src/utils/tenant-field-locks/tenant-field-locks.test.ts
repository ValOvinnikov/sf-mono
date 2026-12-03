import { faker } from '@faker-js/faker';
import { TENANT_FIELD_LOCK_KIND } from '@platform/constants/tenant';
import {
  mockDoneProvisioningSteps,
  mockFirstStepRunningProvisioningSteps,
  mockIdleProvisioningSteps,
  mockInvitedOwner,
  mockJoinedOwner,
  mockMapDomainFailedProvisioningSteps,
  mockPostgresDoneProvisioningSteps,
} from '@platform/testing/tenants/fixtures';
import {
  CONTENT_SOURCE,
  TENANT_PROVISIONING_STATUS,
  TENANT_PROVISIONING_STEP,
  TENANT_PROVISIONING_STEP_STATUS,
} from '@shinefold/db/constants';

import {
  computeTenantFieldLocks,
  lockAllFields,
  type TTenantFieldLockFlags,
  type TTenantFieldLockReason,
} from './tenant-field-locks';

faker.seed(6006);

const MOCK_ERROR = faker.lorem.sentence();
const NO_FLAGS: TTenantFieldLockFlags = {
  isPrimaryCustom: false,
  isSubscribed: false,
};
const BEFORE_AND_AFTER_PROVISIONING = [
  ['provisioning has not started', null, null],
  [
    'provisioning has finished',
    mockDoneProvisioningSteps(),
    TENANT_PROVISIONING_STATUS.READY,
  ],
] as const;
const RUNNING: TTenantFieldLockReason = {
  kind: TENANT_FIELD_LOCK_KIND.RUNNING,
};
const SUCCEEDED: TTenantFieldLockReason = {
  kind: TENANT_FIELD_LOCK_KIND.SUCCEEDED,
};
const ARCHIVED: TTenantFieldLockReason = {
  kind: TENANT_FIELD_LOCK_KIND.ARCHIVED,
};

const everyFieldLockedBy = (reason: TTenantFieldLockReason) => ({
  name: reason,
  primaryDomain: reason,
  plan: reason,
  locale: reason,
  ownerEmail: reason,
});

const everyFieldButPlanLockedBy = (reason: TTenantFieldLockReason) => ({
  name: reason,
  primaryDomain: reason,
  locale: reason,
  ownerEmail: reason,
});

describe(computeTenantFieldLocks, () => {
  it.each([
    ['every step is idle and provisioning is pending', true],
    ['there is no provisioning state at all', false],
  ])('locks nothing when %s', (_, hasSteps) => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      hasSteps ? mockIdleProvisioningSteps() : null,
      hasSteps ? TENANT_PROVISIONING_STATUS.PENDING : null,
      undefined,
      NO_FLAGS,
    );

    expect(locks).toEqual({});
  });

  it('leaves primaryDomain editable when MAP_DOMAIN itself failed', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      mockMapDomainFailedProvisioningSteps(MOCK_ERROR),
      TENANT_PROVISIONING_STATUS.FAILED,
      undefined,
      NO_FLAGS,
    );

    expect(locks).toEqual({});
  });

  it('locks primaryDomain once MAP_DOMAIN completed and a later step failed', () => {
    const steps = {
      ...mockDoneProvisioningSteps(),
      [TENANT_PROVISIONING_STEP.CREATE_WEBHOOK]: {
        status: TENANT_PROVISIONING_STEP_STATUS.FAILED,
        error: MOCK_ERROR,
      },
    };

    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      steps,
      TENANT_PROVISIONING_STATUS.FAILED,
      undefined,
      NO_FLAGS,
    );

    expect(locks).toEqual({
      primaryDomain: {
        kind: TENANT_FIELD_LOCK_KIND.STEP,
        step: TENANT_PROVISIONING_STEP.MAP_DOMAIN,
      },
    });
  });

  it.each([
    [
      'a step is running, the owner email included',
      mockFirstStepRunningProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.PROVISIONING,
    ],
    [
      'provisioning has started before any step has',
      mockIdleProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.PROVISIONING,
    ],
  ])('locks every field as running when %s', (_, steps, status) => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      steps,
      status,
      mockInvitedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual(everyFieldLockedBy(RUNNING));
  });

  it('locks every field but the plan as succeeded once the owner has signed in', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      mockDoneProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.READY,
      mockJoinedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual(everyFieldButPlanLockedBy(SUCCEEDED));
  });

  it('locks every field but the plan as succeeded once a Postgres run has finished', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.POSTGRES,
      mockPostgresDoneProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.READY,
      mockJoinedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual(everyFieldButPlanLockedBy(SUCCEEDED));
  });

  it('locks only primaryDomain once a Postgres run failed after MAP_DOMAIN', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.POSTGRES,
      {
        ...mockPostgresDoneProvisioningSteps(),
        [TENANT_PROVISIONING_STEP.SEED_CONTENT]: {
          status: TENANT_PROVISIONING_STEP_STATUS.FAILED,
          error: MOCK_ERROR,
        },
      },
      TENANT_PROVISIONING_STATUS.FAILED,
      mockJoinedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual({
      primaryDomain: {
        kind: TENANT_FIELD_LOCK_KIND.STEP,
        step: TENANT_PROVISIONING_STEP.MAP_DOMAIN,
      },
    });
  });

  it('locks every field as running while a Postgres run is in progress', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.POSTGRES,
      mockIdleProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.PROVISIONING,
      mockJoinedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual(everyFieldLockedBy(RUNNING));
  });

  it('leaves the owner email editable until the owner signs in', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      mockDoneProvisioningSteps(),
      TENANT_PROVISIONING_STATUS.READY,
      mockInvitedOwner(),
      NO_FLAGS,
    );

    expect(locks).toEqual({
      name: SUCCEEDED,
      primaryDomain: SUCCEEDED,
      locale: SUCCEEDED,
    });
  });

  it.each(BEFORE_AND_AFTER_PROVISIONING)(
    'locks primaryDomain for a custom main address when %s',
    (_, steps, status) => {
      const locks = computeTenantFieldLocks(
        CONTENT_SOURCE.SANITY,
        steps,
        status,
        mockInvitedOwner(),
        {
          ...NO_FLAGS,
          isPrimaryCustom: true,
        },
      );

      expect(locks.primaryDomain).toEqual({
        kind: TENANT_FIELD_LOCK_KIND.CUSTOM_MAIN_DOMAIN,
      });
    },
  );

  it.each(BEFORE_AND_AFTER_PROVISIONING)(
    'locks the plan for a live subscription when %s',
    (_, steps, status) => {
      const locks = computeTenantFieldLocks(
        CONTENT_SOURCE.SANITY,
        steps,
        status,
        mockJoinedOwner(),
        {
          ...NO_FLAGS,
          isSubscribed: true,
        },
      );

      expect(locks.plan).toEqual({ kind: TENANT_FIELD_LOCK_KIND.SUBSCRIBED });
    },
  );

  it('ignores a failed OWNER_ELEVATION step', () => {
    const locks = computeTenantFieldLocks(
      CONTENT_SOURCE.SANITY,
      {
        ...mockDoneProvisioningSteps(),
        [TENANT_PROVISIONING_STEP.OWNER_ELEVATION]: {
          status: TENANT_PROVISIONING_STEP_STATUS.FAILED,
          error: MOCK_ERROR,
        },
      },
      TENANT_PROVISIONING_STATUS.READY,
      undefined,
      NO_FLAGS,
    );

    expect(locks).toEqual(everyFieldButPlanLockedBy(SUCCEEDED));
  });
});

describe(lockAllFields, () => {
  it('locks every field with the given reason', () => {
    const locks = lockAllFields(ARCHIVED);

    expect(locks).toEqual(everyFieldLockedBy(ARCHIVED));
  });
});
