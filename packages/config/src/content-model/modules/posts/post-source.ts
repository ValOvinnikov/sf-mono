import { isPostSource } from '@shinefold/config/content-model/fields';
import {
  readMembers,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { hasLength } from '@shinefold/utils/primitives';

import { POST_SOURCE } from '@shinefold/config/constants';

const isPinned = isPostSource(POST_SOURCE.PINNED);
const isNewestFeatured = isPostSource(POST_SOURCE.NEWEST_FEATURED);

export const isNotPinned = (scope: TFieldScope): boolean => !isPinned(scope);

export const isNotNewestFeatured = (scope: TFieldScope): boolean =>
  !isNewestFeatured(scope);

export const arePinnedPostsSet = (scope: TFieldScope): boolean =>
  isNotPinned(scope) || hasLength(readMembers(scope.value));

export const isFeaturedPostLimitSet = (scope: TFieldScope): boolean =>
  isNotNewestFeatured(scope) || Boolean(scope.value);
