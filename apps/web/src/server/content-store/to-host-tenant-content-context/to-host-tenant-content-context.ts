import type { TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import type { TTenantContentContext } from '@shinefold/service';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';

/** For a tenant row read through the host cache, whose content version can predate the latest publish. */
export const toHostTenantContentContext = async (
  row: TTenant,
): Promise<TMaybeUndefined<TTenantContentContext>> => {
  if (row.contentSource !== CONTENT_SOURCE.POSTGRES) {
    return toTenantContentContext(row, false);
  }

  const contentStore = await queries.tenants.getTenantContentStore(row.id);
  return (
    contentStore && toTenantContentContext({ ...row, ...contentStore }, false)
  );
};
