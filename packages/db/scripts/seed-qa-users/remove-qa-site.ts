import { TENANT_DELETE_OUTCOME } from '@shinefold/config/constants';
import { deleteTenant } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';

import type { TDeprovisionEnv } from '../deprovision-tenant/lib/env';
import { runDeprovisioning } from '../deprovision-tenant/run';

export async function removeQaSite(
  tenant: TTenant,
  env: TDeprovisionEnv,
): Promise<void> {
  const { ok } = await runDeprovisioning(tenant, tenant.name, env);
  if (!ok) {
    throw new Error(
      `seed-qa-users: deprovisioning "${tenant.name}" failed, so it was not deleted; nothing else was written.`,
    );
  }

  const { outcome } = await deleteTenant(tenant.id, env.sanityManagementToken);
  if (outcome !== TENANT_DELETE_OUTCOME.DELETED) {
    throw new Error(
      `seed-qa-users: deleting "${tenant.name}" returned ${outcome}; nothing else was written.`,
    );
  }
}
