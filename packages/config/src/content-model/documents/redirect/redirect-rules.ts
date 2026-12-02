import type { TFieldScope } from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';

export const REDIRECT_SOURCE_FIELD = 'source';
export const REDIRECT_IS_AUTOMATIC_FIELD = 'isAutomatic';

export const HOME_PATH = '/';
const SITE_PATH = /^\/(?:[^\s/?#]+(?:\/[^\s/?#]+)*)?$/;

export const isSitePath = ({ value }: TFieldScope): boolean =>
  !value || (isString(value) && SITE_PATH.test(value));

export const isNotHomePath = ({ value }: TFieldScope): boolean =>
  value !== HOME_PATH;

export const isDestinationOtherThanSource = ({
  value,
  document,
}: TFieldScope): boolean => !value || value !== document[REDIRECT_SOURCE_FIELD];

export const isAutomaticRedirect = ({ document }: TFieldScope): boolean =>
  document[REDIRECT_IS_AUTOMATIC_FIELD] === true;
