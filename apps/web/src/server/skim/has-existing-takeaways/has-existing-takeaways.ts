import {
  isTenantStoreContext,
  service,
  type TTenantContentContext,
} from '@shinefold/service';
import { okResult, safeAsync, type TResult } from '@shinefold/utils';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import { hasStoredPostTakeaways } from '@web/server/skim/has-stored-post-takeaways/has-stored-post-takeaways';
import type { TTenantSanityWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { logger } from '@web/utils/logger/logger';

const readStoredPostTakeaways = safeAsync(hasStoredPostTakeaways);

const readPostTakeaways = (
  postId: string,
  tenant: TTenantContentContext,
): Promise<TResult<boolean>> =>
  isTenantStoreContext(tenant)
    ? readStoredPostTakeaways(tenant.tenantId, postId)
    : service.editorial.skim.v1.hasPostTakeaways(postId, tenant);

// Without tenant write credentials nothing can read the draft; the write gate refuses that tenant later.
export const hasExistingTakeaways = async (
  postId: string,
  { tenant, tenantId }: TTenantSanityWriteContext,
): Promise<TResult<boolean>> => {
  if (!tenant) return okResult(false);

  const result = await readPostTakeaways(postId, tenant);
  if (!result.ok) {
    logger.error(GENERATE_SKIM_LOG.SUMMARY_LOOKUP_FAILED, {
      tenantId,
      postId,
      error: result.error,
    });
  }
  return result;
};
