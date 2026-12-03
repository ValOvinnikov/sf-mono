import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import {
  isTenantStoreContext,
  type TTenantContentContext,
} from '@shinefold/service';

export const isReadSourceMismatch = (
  readTenant: TTenantContentContext,
  { contentSource }: TTenant,
): boolean =>
  isTenantStoreContext(readTenant) !==
  (contentSource === CONTENT_SOURCE.POSTGRES);
