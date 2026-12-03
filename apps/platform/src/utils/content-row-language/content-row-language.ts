import {
  isLocaleIsoCode,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const contentRowLanguage = (
  language: TMaybeUndefined<string>,
  defaultLanguage: TLocaleIsoCode,
): TLocaleIsoCode =>
  language && isLocaleIsoCode(language) ? language : defaultLanguage;
