import { hasLength } from '@shinefold/utils/primitives';
import {
  EXPIRE_NOW,
  LANDING_ROUTE_PURGE_ARGS,
} from '@web/constants/revalidate';
import { isLandingRoutePurged } from '@web/server/revalidate/is-landing-route-purged/is-landing-route-purged';
import { purgeDerivedPaths } from '@web/server/revalidate/purge-derived-paths/purge-derived-paths';
import {
  resolveDerivedRevalidatePaths,
  type TResolveDerivedRevalidatePathsInput,
} from '@web/server/revalidate/resolve-derived-revalidate-paths/resolve-derived-revalidate-paths';
import { revalidatePath, revalidateTag } from 'next/cache';

export type TPurgeRevalidatedCacheInput =
  TResolveDerivedRevalidatePathsInput & { tags: string[] };

/** Resolves to whether a path purge ran. */
export const purgeRevalidatedCache = async ({
  tags,
  ...document
}: TPurgeRevalidatedCacheInput): Promise<boolean> => {
  for (const tag of tags) {
    revalidateTag(tag, EXPIRE_NOW);
  }

  if (!hasLength(tags)) {
    return false;
  }
  // Tag expiry does not invalidate prerendered routes, so paths go too.
  const { type, id, tenantId } = document;
  purgeDerivedPaths(await resolveDerivedRevalidatePaths(document), {
    type,
    id,
    tenantId,
  });
  if (isLandingRoutePurged(document)) {
    revalidatePath(...LANDING_ROUTE_PURGE_ARGS);
  }
  return true;
};
