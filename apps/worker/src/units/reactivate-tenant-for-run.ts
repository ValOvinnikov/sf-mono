import { reactivateTenant } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { FatalError } from 'workflow';

export async function reactivateTenantForRun(
  tenantId: string,
): Promise<TTenant> {
  const reactivated = await reactivateTenant(tenantId);
  if (!reactivated.ok) {
    throw new FatalError(
      `Tenant "${tenantId}" could not be reactivated (${reactivated.error}).`,
    );
  }
  return reactivated.data;
}
