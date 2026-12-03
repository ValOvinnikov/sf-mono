import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import {
  contentLanguageTag,
  knownContentLanguageTag,
  readContentLanguageParam,
  withContentLanguageParam,
} from './content-language-param';

const { EN, NL } = LOCALE_ISO_CODES;
const LANGUAGES = mockContentLanguageState();
const LIST_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.POSTS);
const STATUS_QUERY = `${CONTENT_LIST_SEARCH_PARAM.STATUS}=${CONTENT_LIST_STATUS.DRAFT}`;
const UNKNOWN_TAG = 'xx';
const DUTCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`;
const FRENCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.FR}`;

describe(readContentLanguageParam, () => {
  it.each([
    ['absent', undefined],
    ['an unknown tag', UNKNOWN_TAG],
    ['a language the site does not offer', LOCALE_BCP47_TAGS.FR],
    ['the default language’s own tag', LOCALE_BCP47_TAGS.EN],
  ])('reads %s as the default language', (_case, param) => {
    expect(readContentLanguageParam(param, LANGUAGES)).toBe(EN);
  });

  it('reads an offered language from its tag', () => {
    expect(readContentLanguageParam(LOCALE_BCP47_TAGS.NL, LANGUAGES)).toBe(NL);
  });

  it('reads the first of a repeated parameter', () => {
    expect(
      readContentLanguageParam(
        [LOCALE_BCP47_TAGS.NL, LOCALE_BCP47_TAGS.EN],
        LANGUAGES,
      ),
    ).toBe(NL);
  });

  it('ignores the parameter on a site with one language', () => {
    expect(
      readContentLanguageParam(
        LOCALE_BCP47_TAGS.NL,
        mockContentLanguageState({ offered: [EN], live: [EN] }),
      ),
    ).toBe(EN);
  });
});

describe(contentLanguageTag, () => {
  it('writes no tag for the default language', () => {
    expect(contentLanguageTag(EN, EN)).toBeUndefined();
  });

  it('writes another language’s tag', () => {
    expect(contentLanguageTag(NL, EN)).toBe(LOCALE_BCP47_TAGS.NL);
  });
});

describe(knownContentLanguageTag, () => {
  it.each([null, UNKNOWN_TAG])('drops %s', (param) => {
    expect(knownContentLanguageTag(param)).toBeUndefined();
  });

  it('keeps a known tag', () => {
    expect(knownContentLanguageTag(LOCALE_BCP47_TAGS.NL)).toBe(
      LOCALE_BCP47_TAGS.NL,
    );
  });
});

describe(withContentLanguageParam, () => {
  it('adds the tag beside the other parameters', () => {
    expect(
      withContentLanguageParam(
        `${LIST_PATH}?${STATUS_QUERY}`,
        LOCALE_BCP47_TAGS.NL,
      ),
    ).toBe(`${LIST_PATH}?${STATUS_QUERY}&${DUTCH_QUERY}`);
  });

  it('replaces a tag already there', () => {
    expect(
      withContentLanguageParam(
        `${LIST_PATH}?${FRENCH_QUERY}`,
        LOCALE_BCP47_TAGS.NL,
      ),
    ).toBe(`${LIST_PATH}?${DUTCH_QUERY}`);
  });

  it('removes the tag for the default language', () => {
    expect(
      withContentLanguageParam(
        `${LIST_PATH}?${DUTCH_QUERY}&${STATUS_QUERY}`,
        undefined,
      ),
    ).toBe(`${LIST_PATH}?${STATUS_QUERY}`);
  });

  it('leaves an address with no tag to remove as it is', () => {
    expect(withContentLanguageParam(LIST_PATH, undefined)).toBe(LIST_PATH);
  });

  it('drops the question mark once no parameter is left', () => {
    expect(
      withContentLanguageParam(`${LIST_PATH}?${DUTCH_QUERY}`, undefined),
    ).toBe(LIST_PATH);
  });
});
