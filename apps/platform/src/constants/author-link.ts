import { TENANT_FIELD_ERROR } from '@platform/constants/tenant';
import type { TContentRule } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const AUTHOR_LINK_FIELD_ERROR = {
  NAME_REQUIRED: TENANT_FIELD_ERROR.NAME_REQUIRED,
} as const;

export type TAuthorLinkFieldError =
  TValueOf<typeof AUTHOR_LINK_FIELD_ERROR> | TContentRule;

export const AUTHOR_LINK_ADD_ME = 'ADD_ME';

export const AUTHOR_LINK_LOG = {
  LINK_FAILED: 'content.author_link_failed',
} as const;
