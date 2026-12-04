import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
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
