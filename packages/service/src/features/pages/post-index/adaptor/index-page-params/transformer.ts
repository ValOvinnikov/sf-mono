import type { TMaybeUndefined } from '@shinefold/config';
import { toPagesAfterFirst } from '@shinefold/utils';

export type TRawIndexPageParams = {
  blogPosts: { total: number };
  pageSize: TMaybeUndefined<number>;
};

export function toIndexPageParams({
  blogPosts,
  pageSize,
}: TRawIndexPageParams): { page: string }[] {
  if (!pageSize) return [];

  return toPagesAfterFirst(blogPosts.total, pageSize).map((page) => ({
    page: String(page),
  }));
}
