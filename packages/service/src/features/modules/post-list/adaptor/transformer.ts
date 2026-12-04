import { toModuleHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/to-module-heading-block';
import { toLayout } from '@shinefold/service/shared/transformers/layout/to-layout';
import { toModuleAppearance } from '@shinefold/service/shared/transformers/module/to-module-appearance';
import { toPostCard } from '@shinefold/service/shared/transformers/post/to-post-card';
import { toTotalPages } from '@shinefold/utils';
import type { InferResultType } from 'groqd';

import type { postListModulePaginatedPostsQuery } from './posts.query';
import type { postListModuleQuery } from './query';
import type { TPostListModule } from './types';

export type TRawPostListModule = InferResultType<typeof postListModuleQuery>;
export type TRawPostListModulePosts = InferResultType<
  ReturnType<typeof postListModulePaginatedPostsQuery>
>;

export function toPostListModule(
  raw: TRawPostListModule,
  rawPosts: TRawPostListModulePosts,
  currentPage: number,
): TPostListModule {
  return {
    brandVariant: raw.brandVariant,
    headingBlock: toModuleHeadingBlock(raw.headingBlock),
    posts: rawPosts.posts.map((rawPost) => toPostCard(rawPost)),
    layout: toLayout(raw.layout),
    contentAlignment: raw.contentAlignment ?? undefined,
    showImages: raw.showImages,
    ...toModuleAppearance(raw),
    currentPage,
    totalPages: toTotalPages(rawPosts.total, raw.pageSize),
  };
}
