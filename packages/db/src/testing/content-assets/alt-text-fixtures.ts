import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

export const MOCK_ALT_TEXT_SEARCH = 'lighthouse';
export const MOCK_ALT_TEXT = {
  [LOCALE_ISO_CODES.EN]: `A ${MOCK_ALT_TEXT_SEARCH}`,
};
export const MOCK_TRANSLATED_ALT_TEXT = {
  [LOCALE_ISO_CODES.NL]: 'Een vuurtoren',
};
export const MOCK_TYPED_ALT = 'Een witte vuurtoren';
export const MOCK_SUGGESTED_ALT_LOCALES = {
  [LOCALE_ISO_CODES.EN]: true,
  [LOCALE_ISO_CODES.NL]: true,
} as const;
