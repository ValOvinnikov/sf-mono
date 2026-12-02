import type { TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import {
  getPlatformSanityContext,
  type TTenantContentContext,
} from '@shinefold/service';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import { isProductionEnvironment } from '@web/utils/is-production-environment';
import { notFound } from 'next/navigation';

/** A draft preview reads only the tenant's own content, never the platform fallback. */
export const toSanityContext = (
  tenantId: TMaybeUndefined<string>,
  row: TMaybeUndefined<TTenant>,
  isDraftPreview: boolean,
): TTenantContentContext => {
  if (!tenantId) return getPlatformSanityContext();

  const context = row && toTenantContentContext(row, isDraftPreview);
  if (context) return context;

  if (isDraftPreview || isProductionEnvironment()) {
    notFound();
  }
  return getPlatformSanityContext();
};
