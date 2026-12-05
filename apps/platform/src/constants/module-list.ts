import { TENANT_VISIBILITY } from '@platform/constants/tenant';
import type { TValueOf } from '@shinefold/config/utils';

export const MODULE_USAGE = {
  ALL: TENANT_VISIBILITY.ALL,
  SEVERAL: 'SEVERAL',
  ONE: 'ONE',
  NONE: 'NONE',
} as const;

export type TModuleUsage = TValueOf<typeof MODULE_USAGE>;

export const MODULE_LIST_SEARCH_PARAM = {
  USAGE: 'usage',
} as const;

export const MODULE_USED_ON_SHOWN_TITLES = 3;
