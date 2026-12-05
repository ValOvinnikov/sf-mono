import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import {
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TSearchParam } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';

export const GUIDE_SEGMENT = 'guides';

export const GUIDE_SEARCH_PARAM = {
  PAGE: CONTENT_LIST_SEARCH_PARAM.PAGE,
} as const;

export type TGuideSearchParams = Partial<
  Record<TValueOf<typeof GUIDE_SEARCH_PARAM>, TSearchParam>
>;

export const GUIDE_ROW_KIND = {
  GUIDE: 'GUIDE',
  CHAPTER: 'CHAPTER',
  PAGE: 'PAGE',
} as const;

export type TGuideRowKind = TValueOf<typeof GUIDE_ROW_KIND>;

export const GUIDE_SWITCH_FIELDS = [
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
] as const;

export type TGuideSwitchField = (typeof GUIDE_SWITCH_FIELDS)[number];

export const GUIDE_PUBLISH_HOLD = {
  PROBLEMS: 'PROBLEMS',
  SHARED_CHANGES: 'SHARED_CHANGES',
} as const;

export type TGuidePublishHold = TValueOf<typeof GUIDE_PUBLISH_HOLD>;

export const GUIDE_TREE_ADD_PLACE = {
  LIST_END: 'LIST_END',
  CHAPTER: 'CHAPTER',
} as const;

export type TGuideTreeAddPlace = TValueOf<typeof GUIDE_TREE_ADD_PLACE>;
