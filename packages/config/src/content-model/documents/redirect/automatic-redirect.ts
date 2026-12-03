import { REDIRECT_IS_AUTOMATIC_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentValue } from '@shinefold/config/content-model/format';

export const isAutomaticRedirectDocument = (document: TContentValue): boolean =>
  document[REDIRECT_IS_AUTOMATIC_FIELD] === true;
