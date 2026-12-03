import { FIELD_KIND, type TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedEntries,
  type TContentValue,
  type TField,
} from '@shinefold/config/content-model';
import { capitalize } from 'remeda';

const LOCALIZED_ENTRY_TYPE: Partial<Record<TField['kind'], string>> = {
  [FIELD_KIND.STRING]: 'internationalizedArrayStringValue',
  [FIELD_KIND.TEXT]: 'internationalizedArrayTextValue',
};

export const toLocalizedEntryType = (field: TField): string =>
  field.kind === FIELD_KIND.RICH_TEXT && 'type' in field
    ? `internationalizedArray${capitalize(field.type)}Value`
    : (LOCALIZED_ENTRY_TYPE[field.kind] ?? '');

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
