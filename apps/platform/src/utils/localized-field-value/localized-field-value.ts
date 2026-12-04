import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedEntries,
  type TContentValue,
} from '@shinefold/config/content-model';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';

// The site shows a stored empty value instead of falling back to the default language's.
const isCleared = (value: unknown): boolean =>
  isUndefined(value) || (Array.isArray(value) && !hasLength(value));

export const writeLocalizedFieldValue = (
  value: unknown,
  language: TLocaleIsoCode,
  entryType: string,
  entryValue: unknown,
): readonly TContentValue[] => {
  const entries = readLocalizedEntries(value);

  if (isCleared(entryValue)) {
    return entries.filter((entry) => entry.language !== language);
  }

  const isPresent = entries.some((entry) => entry.language === language);

  return isPresent
    ? entries.map((entry) =>
        entry.language === language ? { ...entry, value: entryValue } : entry,
      )
    : [
        ...entries,
        { _key: language, _type: entryType, language, value: entryValue },
      ];
};
