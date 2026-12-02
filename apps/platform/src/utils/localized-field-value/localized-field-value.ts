import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedValue,
  type TContentValue,
} from '@shinefold/config/content-model';
import { isPlainObject } from '@shinefold/utils/primitives';

const toEntries = (value: unknown): readonly TContentValue[] =>
  Array.isArray(value) ? value.filter(isPlainObject) : [];

export const readLocalizedFieldValue = (
  value: unknown,
  language: TLocaleIsoCode,
): unknown => readLocalizedValue(value, language);

export const writeLocalizedFieldValue = (
  value: unknown,
  language: TLocaleIsoCode,
  entryType: string,
  entryValue: unknown,
): readonly TContentValue[] => {
  const entries = toEntries(value);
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
