import { getTenantById } from '@shinefold/db/queries/tenants';
import { MOCK_RUN_CONTEXT } from '@worker/testing/run/fixtures';
import {
  MOCK_TENANT_ID,
  mockPostgresTenant,
  mockProvisionedTenant,
} from '@worker/testing/tenant/fixtures';
import { atStepAttempt } from '@worker/testing/workflow/step-attempt';
import { wakeOwnerAccess } from '@worker/utils/owner-access-run/owner-access-run';

import { startOwnerAccess } from './start-owner-access';

vi.mock('@shinefold/db/queries/tenants');
vi.mock('@worker/utils/owner-access-run/owner-access-run');
vi.mock('workflow');

describe(startOwnerAccess, () => {
  beforeEach(() => {
    atStepAttempt(1);
  });

  it('wakes the owner-access run for a Sanity tenant', async () => {
    vi.mocked(getTenantById).mockResolvedValue(mockProvisionedTenant());

    await startOwnerAccess(MOCK_TENANT_ID, MOCK_RUN_CONTEXT);

    expect(wakeOwnerAccess).toHaveBeenCalledWith(MOCK_TENANT_ID);
  });

  it('starts no owner-access run for a Postgres tenant', async () => {
    vi.mocked(getTenantById).mockResolvedValue(mockPostgresTenant());

    await startOwnerAccess(MOCK_TENANT_ID, MOCK_RUN_CONTEXT);

    expect(wakeOwnerAccess).not.toHaveBeenCalled();
  });
});
