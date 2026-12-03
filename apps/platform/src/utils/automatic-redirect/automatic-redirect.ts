import { REDIRECT_IS_AUTOMATIC_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

export const isAutomaticRedirectDocument = (
  document: TContentDocument,
): boolean => document[REDIRECT_IS_AUTOMATIC_FIELD] === true;
