import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  hasLocalizedValue,
  readLocalizedBlockText,
  readLocalizedString,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { truncate } from 'remeda';

const FALLBACK_TEXT_MAX_LENGTH = 120;
const FALLBACK_TEXT_OMISSION = '…';

export type TLocalizedFieldNotes = {
  missingIn: readonly TLocaleIsoCode[];
  fallbackText: TMaybeUndefined<string>;
};

type TLocalizedFieldLanguages = {
  language: TLocaleIsoCode;
  defaultLanguage: TLocaleIsoCode;
  offered: readonly TLocaleIsoCode[];
};

const NO_NOTES: TLocalizedFieldNotes = {
  missingIn: [],
  fallbackText: undefined,
};

const readText = (
  value: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> =>
  readLocalizedString(value, language) ??
  readLocalizedBlockText(value, language);

export const localizedFieldNotes = (
  value: unknown,
  { language, defaultLanguage, offered }: TLocalizedFieldLanguages,
): TLocalizedFieldNotes => {
  if (
    !hasArrayGotMultipleItems(offered) ||
    !hasLocalizedValue(value, defaultLanguage)
  ) {
    return NO_NOTES;
  }

  if (language === defaultLanguage) {
    return {
      missingIn: offered.filter(
        (other) => other !== language && !hasLocalizedValue(value, other),
      ),
      fallbackText: undefined,
    };
  }

  const text = readText(value, defaultLanguage);

  return {
    missingIn: [],
    fallbackText:
      text && !hasLocalizedValue(value, language)
        ? truncate(text, FALLBACK_TEXT_MAX_LENGTH, {
            omission: FALLBACK_TEXT_OMISSION,
          })
        : undefined,
  };
};
