import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import type { TContentLanguageState } from '@platform/context/content-language-provider';
import { makeEnTranslator } from '@platform/testing/en-translator';
import type { TPageLanguage } from '@platform/utils/link-page-languages/link-page-languages';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocumentTranslation } from '@shinefold/db/queries/content-documents';

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_ENGLISH_AND_DUTCH = [EN, NL] as const;
const tContentLanguage = makeEnTranslator('contentLanguage');
const tLanguageNames = makeEnTranslator('languageNames');
const tContentList = makeEnTranslator('contentList');
const contentLanguageFaker = createMockFaker(8515);

export const DUTCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`;
export const STATUS_QUERY = `${CONTENT_LIST_SEARCH_PARAM.STATUS}=${CONTENT_LIST_STATUS.DRAFT}`;

export const MOCK_KEPT_FRENCH: Partial<TContentLanguageState> = {
  offered: [EN, NL, FR],
  live: [EN, NL],
  current: FR,
};

export const untranslatedFilterName = (count: number) =>
  tContentList(`status.${CONTENT_LIST_STATUS.UNTRANSLATED}`, { count });

export const languageSwitcherName = (language: TLocaleIsoCode) =>
  tContentLanguage('switcherLabel', { language: tLanguageNames(language) });

export const keptLanguageTitle = (language: TLocaleIsoCode) =>
  tContentLanguage('keptTitle', { language: tLanguageNames(language) });

const destinationLine =
  (key: 'untranslatedDestination' | 'unpublishedDestination') =>
  (language: TLocaleIsoCode) =>
    tContentLanguage(key, {
      language: tLanguageNames(language),
      defaultLanguage: tLanguageNames(EN),
    });

export const untranslatedDestinationLine = destinationLine(
  'untranslatedDestination',
);

export const unpublishedDestinationLine = destinationLine(
  'unpublishedDestination',
);

export const mockPageTranslation = (
  overrides: Partial<TContentDocumentTranslation> = {},
): TContentDocumentTranslation => ({
  id: contentLanguageFaker.string.uuid(),
  language: EN,
  hasDraft: false,
  hasPublished: true,
  isInTrash: false,
  ...overrides,
});

export const mockPageLanguage = (
  language: TLocaleIsoCode,
  isPublished = true,
): TPageLanguage => ({ language, isPublished });

export const ENGLISH_SWITCHER = languageSwitcherName(EN);

export const mockContentLanguageState = (
  overrides: Partial<TContentLanguageState> = {},
): TContentLanguageState => ({
  defaultLanguage: EN,
  offered: MOCK_ENGLISH_AND_DUTCH,
  live: MOCK_ENGLISH_AND_DUTCH,
  current: EN,
  canUpgrade: true,
  ...overrides,
});
