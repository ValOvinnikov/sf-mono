import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { TENANT_VISIBILITY } from '@platform/constants/tenant';
import type { TValueOf } from '@shinefold/config/utils';

export const MODULE_USAGE = {
  ALL: TENANT_VISIBILITY.ALL,
  SEVERAL: 'SEVERAL',
  ONE: 'ONE',
  NONE: 'NONE',
} as const;

export const MODULE_LIST_FILTER = {
  ...MODULE_USAGE,
  UNTRANSLATED: CONTENT_LIST_STATUS.UNTRANSLATED,
} as const;

export type TModuleListFilter = TValueOf<typeof MODULE_LIST_FILTER>;

export const MODULE_LIST_SEARCH_PARAM = {
  USAGE: 'usage',
} as const;

export const MODULE_USED_ON_SHOWN_TITLES = 3;
