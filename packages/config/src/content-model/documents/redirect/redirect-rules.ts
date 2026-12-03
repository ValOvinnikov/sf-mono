import { REDIRECT_SOURCE_FIELD } from '@shinefold/config/content-model/fields';
import type { TFieldScope } from '@shinefold/config/content-model/format';
import { routes } from '@shinefold/config/routes';
import { isString } from '@shinefold/utils/primitives';

import { isAutomaticRedirectDocument } from './automatic-redirect';

const SITE_PATH = /^\/(?:[^\s/?#]+(?:\/[^\s/?#]+)*)?$/;

export const isSitePath = ({ value }: TFieldScope): boolean =>
  !value || (isString(value) && SITE_PATH.test(value));

export const isNotHomePath = ({ value }: TFieldScope): boolean =>
  value !== routes.home();

export const isDestinationOtherThanSource = ({
  value,
  document,
}: TFieldScope): boolean => !value || value !== document[REDIRECT_SOURCE_FIELD];

export const isAutomaticRedirect = ({ document }: TFieldScope): boolean =>
  isAutomaticRedirectDocument(document);
