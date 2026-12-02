import type { TMaybeUndefined } from '@shinefold/config';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';

export async function raiseTenantContentVersion(
  tenantId: string,
): Promise<TMaybeUndefined<number>> {
  const [row] = await raiseContentVersionWhere(tenantId);

  return row?.contentVersion;
}
