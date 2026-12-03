import type { TContentLanguageState } from '@platform/context/content-language-provider';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

const ENGLISH_AND_DUTCH = [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL] as const;

export const mockContentLanguageState = (
  overrides: Partial<TContentLanguageState> = {},
): TContentLanguageState => ({
  defaultLanguage: LOCALE_ISO_CODES.EN,
  offered: ENGLISH_AND_DUTCH,
  live: ENGLISH_AND_DUTCH,
  current: LOCALE_ISO_CODES.EN,
  canUpgrade: true,
  ...overrides,
});
