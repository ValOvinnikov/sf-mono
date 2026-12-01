import {
  readMembers,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { hasLength } from '@shinefold/utils/primitives';

import { POST_SOURCE, type TPostSource } from '@shinefold/config/constants';

export const isNotPostSource =
  (source: TPostSource) =>
  ({ parent }: TFieldScope): boolean =>
    parent['postSource'] !== source;

const isNotPinned = isNotPostSource(POST_SOURCE.PINNED);
const isNotNewestFeatured = isNotPostSource(POST_SOURCE.NEWEST_FEATURED);

export const arePinnedPostsSet = (scope: TFieldScope): boolean =>
  isNotPinned(scope) || hasLength(readMembers(scope.value));

export const isFeaturedPostLimitSet = (scope: TFieldScope): boolean =>
  isNotNewestFeatured(scope) || Boolean(scope.value);
