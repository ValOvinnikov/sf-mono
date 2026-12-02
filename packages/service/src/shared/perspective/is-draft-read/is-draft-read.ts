import { SANITY_PERSPECTIVE } from '@shinefold/config/constants';
import type { TTenantReadOptions } from '@shinefold/service/shared/types/tenant/tenant-read-options';

export function isDraftRead({ perspective }: TTenantReadOptions): boolean {
  return perspective === SANITY_PERSPECTIVE.DRAFTS;
}
