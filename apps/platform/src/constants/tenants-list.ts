import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import { MEDIA_LIST_SEARCH_PARAM } from '@platform/constants/media';

export const TENANTS_LIST_SEARCH_PARAM = {
  ARCHIVED: 'archived',
  SORT: MEDIA_LIST_SEARCH_PARAM.SORT,
  DIRECTION: 'direction',
  SEARCH: 'q',
  PAGE: CONTENT_LIST_SEARCH_PARAM.PAGE,
} as const;
