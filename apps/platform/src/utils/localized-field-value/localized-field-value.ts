import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedEntries,
  type TContentValue,
} from '@shinefold/config/content-model';

export const writeLocalizedFieldValue = (
  value: unknown,
  language: TLocaleIsoCode,
  entryType: string,
  entryValue: unknown,
): readonly TContentValue[] => {
  const entries = readLocalizedEntries(value);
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
