import type { TMaybeUndefined } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import type { InferResultType } from 'groqd';

import type { postListPageSizeQuery } from './query';

export type TRawPostListPageSize = InferResultType<
  typeof postListPageSizeQuery
>[number];

export function toFirstPostListPageSize(
  moduleIds: string[],
  raw: TRawPostListPageSize[],
): TMaybeUndefined<number> {
  const byId = new Map(raw.map((module) => [module._id, module.pageSize]));
  const firstId = moduleIds.find((id) => byId.has(id));

  return isUndefined(firstId) ? undefined : (byId.get(firstId) ?? undefined);
}
