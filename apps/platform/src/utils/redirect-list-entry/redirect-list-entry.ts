import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import {
  REDIRECT_STATUS,
  type TRedirectStatus,
} from '@shinefold/config/constants';
import {
  isAutomaticRedirectDocument,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_STATUS_FIELD,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export type TRedirectListEntry = {
  to: TMaybeUndefined<string>;
  isPrefix: boolean;
  status: TRedirectStatus;
  isAutomatic: boolean;
};

export const toRedirectListEntry = ({
  values = {},
}: Pick<TContentListRow, 'values'>): TRedirectListEntry => {
  const status = values[REDIRECT_STATUS_FIELD];
  const to = values[REDIRECT_DESTINATION_FIELD];

  return {
    to: isString(to) ? to : undefined,
    isPrefix: values[REDIRECT_IS_PREFIX_FIELD] === true,
    status:
      status === REDIRECT_STATUS.TEMPORARY
        ? REDIRECT_STATUS.TEMPORARY
        : REDIRECT_STATUS.PERMANENT,
    isAutomatic: isAutomaticRedirectDocument(values),
  };
};
