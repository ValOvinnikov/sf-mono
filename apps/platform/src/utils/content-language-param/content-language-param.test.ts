import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  DUTCH_QUERY,
  mockContentLanguageState,
  STATUS_QUERY,
} from '@platform/testing/content-editor/content-language-fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import {
  chosenContentLanguageTag,
  contentLanguageTag,
  knownContentLanguageTag,
  requestedContentLanguage,
  withContentLanguageParam,
} from './content-language-param';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_LANGUAGES = mockContentLanguageState();
const MOCK_UNKNOWN_TAG = 'xx';
const MOCK_FRAGMENT = '#body';
const LIST_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.POSTS);
const FRENCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.FR}`;

describe(requestedContentLanguage, () => {
  it.each([
    ['absent', undefined, MOCK_LANGUAGES.offered],
    ['an unknown tag', MOCK_UNKNOWN_TAG, MOCK_LANGUAGES.offered],
    [
      'a language the site does not offer',
      LOCALE_BCP47_TAGS.FR,
      MOCK_LANGUAGES.offered,
    ],
    ['any other tag on a site with one language', LOCALE_BCP47_TAGS.NL, [EN]],
  ])(
    'requests no language when the parameter is %s',
    (_case, param, offered) => {
      expect(requestedContentLanguage(param, offered)).toBeUndefined();
    },
  );

  it.each([
    ['the default language’s own tag', LOCALE_BCP47_TAGS.EN, EN],
    ['an offered language’s tag', LOCALE_BCP47_TAGS.NL, NL],
    [
      'the first of a repeated parameter',
      [LOCALE_BCP47_TAGS.NL, LOCALE_BCP47_TAGS.EN],
      NL,
    ],
  ])('requests %s', (_case, param, expected) => {
    expect(requestedContentLanguage(param, MOCK_LANGUAGES.offered)).toBe(
      expected,
    );
  });
});

describe(contentLanguageTag, () => {
  it.each([
    ['no tag for the default language', EN, undefined],
    ['another language’s tag', NL, LOCALE_BCP47_TAGS.NL],
  ])('writes %s', (_case, current, expected) => {
    expect(contentLanguageTag({ current, defaultLanguage: EN })).toBe(expected);
  });
});

describe(chosenContentLanguageTag, () => {
  it.each([
    ['no tag for the default language on a list', undefined, undefined],
    ['the default language’s tag on a page', NL, LOCALE_BCP47_TAGS.EN],
  ])('writes %s', (_case, pageLanguage, expected) => {
    expect(
      chosenContentLanguageTag({ defaultLanguage: EN, pageLanguage }, EN),
    ).toBe(expected);
  });
});

describe(knownContentLanguageTag, () => {
  it.each([
    [null, undefined],
    [MOCK_UNKNOWN_TAG, undefined],
    [LOCALE_BCP47_TAGS.NL, LOCALE_BCP47_TAGS.NL],
  ])('reads %s as %s', (param, expected) => {
    expect(knownContentLanguageTag(param)).toBe(expected);
  });
});

describe(withContentLanguageParam, () => {
  it.each([
    [
      'adds the tag beside the other parameters',
      `${LIST_PATH}?${STATUS_QUERY}`,
      LOCALE_BCP47_TAGS.NL,
      `${LIST_PATH}?${STATUS_QUERY}&${DUTCH_QUERY}`,
    ],
    [
      'replaces a tag already there',
      `${LIST_PATH}?${FRENCH_QUERY}`,
      LOCALE_BCP47_TAGS.NL,
      `${LIST_PATH}?${DUTCH_QUERY}`,
    ],
    [
      'removes the tag for the default language',
      `${LIST_PATH}?${DUTCH_QUERY}&${STATUS_QUERY}`,
      undefined,
      `${LIST_PATH}?${STATUS_QUERY}`,
    ],
    [
      'leaves an address with no tag to remove as it is',
      LIST_PATH,
      undefined,
      LIST_PATH,
    ],
    [
      'drops the question mark once no parameter is left',
      `${LIST_PATH}?${DUTCH_QUERY}`,
      undefined,
      LIST_PATH,
    ],
    [
      'keeps the fragment after the parameters',
      `${LIST_PATH}${MOCK_FRAGMENT}`,
      LOCALE_BCP47_TAGS.NL,
      `${LIST_PATH}?${DUTCH_QUERY}${MOCK_FRAGMENT}`,
    ],
  ])('%s', (_case, href, tag, expected) => {
    expect(withContentLanguageParam(href, tag)).toBe(expected);
  });
});
