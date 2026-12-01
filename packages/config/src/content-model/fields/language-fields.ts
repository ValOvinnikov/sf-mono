import { field } from '@shinefold/config/content-model/format';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

export const LANGUAGE_FIELD = 'language';

export const languageField = () =>
  dropdownField(LANGUAGE_FIELD, LOCALE_ISO_CODES, {
    isReadOnly: true,
    isHidden: true,
  });

export const languageSwitcherField = () =>
  field.boolean('showLanguageSwitcher', { default: false });
