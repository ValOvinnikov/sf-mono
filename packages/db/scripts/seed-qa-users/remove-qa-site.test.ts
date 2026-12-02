import {
  TENANT_DELETE_OUTCOME,
  TENANT_DELETE_SANITY_PROJECT_OUTCOME,
} from '@shinefold/config/constants';
import { deleteTenant } from '@shinefold/db/queries/tenants';
import { MOCK_DEPROVISION_ENV } from '@shinefold/db/testing/deprovision-tenant/fixtures';
import { mockTenant } from '@shinefold/db/testing/tenants/fixtures';

import { runDeprovisioning } from '../deprovision-tenant/run';

import { removeQaSite } from './remove-qa-site';

vi.mock('../deprovision-tenant/run');
vi.mock('@shinefold/db/queries/tenants');

const MOCK_TENANT = mockTenant();

describe(removeQaSite, () => {
  beforeEach(() => {
    vi.mocked(runDeprovisioning).mockResolvedValue({ ok: true });
    vi.mocked(deleteTenant).mockResolvedValue({
      outcome: TENANT_DELETE_OUTCOME.DELETED,
      sanityProject: TENANT_DELETE_SANITY_PROJECT_OUTCOME.NO_PROJECT,
    });
  });

  it('deprovisions the site, confirming its name, then deletes it', async () => {
    await removeQaSite(MOCK_TENANT, MOCK_DEPROVISION_ENV);

    expect(runDeprovisioning).toHaveBeenCalledWith(
      MOCK_TENANT,
      MOCK_TENANT.name,
      MOCK_DEPROVISION_ENV,
    );
    expect(deleteTenant).toHaveBeenCalledWith(
      MOCK_TENANT.id,
      MOCK_DEPROVISION_ENV.sanityManagementToken,
    );
  });

  it('fails, naming the site, when the delete leaves it in place', async () => {
    vi.mocked(deleteTenant).mockResolvedValue({
      outcome: TENANT_DELETE_OUTCOME.NOT_ARCHIVED,
    });

    await expect(
      removeQaSite(MOCK_TENANT, MOCK_DEPROVISION_ENV),
    ).rejects.toThrow(MOCK_TENANT.name);
  });

  it('leaves a site whose deprovisioning failed undeleted', async () => {
    vi.mocked(runDeprovisioning).mockResolvedValue({ ok: false });

    await expect(
      removeQaSite(MOCK_TENANT, MOCK_DEPROVISION_ENV),
    ).rejects.toThrow(MOCK_TENANT.name);
    expect(deleteTenant).not.toHaveBeenCalled();
  });
});
