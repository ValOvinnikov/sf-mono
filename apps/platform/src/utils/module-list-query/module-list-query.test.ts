import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import {
  MODULE_LIST_SEARCH_PARAM,
  MODULE_USAGE,
} from '@platform/constants/module-list';
import { DUTCH_QUERY } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_MODULE_LIST_PATH,
  MOCK_MODULE_TITLE,
  mockModuleListQuery,
} from '@platform/testing/content-editor/module-list-fixtures';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';

import { moduleListHref, parseModuleListQuery } from './module-list-query';

const MOCK_UNKNOWN_USAGE = 'SOMETIMES';

describe(parseModuleListQuery, () => {
  it('reads an empty query as every module, unsearched', () => {
    expect(parseModuleListQuery({})).toEqual(mockModuleListQuery());
  });

  it('reads the usage and search from the URL', () => {
    const query = parseModuleListQuery({
      [MODULE_LIST_SEARCH_PARAM.USAGE]: MODULE_USAGE.SEVERAL,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: ` ${MOCK_MODULE_TITLE} `,
    });

    expect(query).toEqual(
      mockModuleListQuery({
        usage: MODULE_USAGE.SEVERAL,
        search: MOCK_MODULE_TITLE,
      }),
    );
  });

  it('falls back to every module for an unknown usage', () => {
    expect(
      parseModuleListQuery({
        [MODULE_LIST_SEARCH_PARAM.USAGE]: MOCK_UNKNOWN_USAGE,
      }).usage,
    ).toBe(MODULE_USAGE.ALL);
  });
});

describe(moduleListHref, () => {
  it('leaves the defaults out of the address', () => {
    expect(moduleListHref(MOCK_MODULE_LIST_PATH, mockModuleListQuery())).toBe(
      MOCK_MODULE_LIST_PATH,
    );
  });

  it('round-trips a filtered, searched list through the address', () => {
    const query = mockModuleListQuery({
      usage: MODULE_USAGE.NONE,
      search: MOCK_MODULE_TITLE,
    });
    const url = new URL(
      moduleListHref(MOCK_MODULE_LIST_PATH, query),
      'https://platform.test',
    );

    expect(parseModuleListQuery(Object.fromEntries(url.searchParams))).toEqual(
      query,
    );
  });

  it('keeps the chosen content language', () => {
    expect(
      moduleListHref(
        MOCK_MODULE_LIST_PATH,
        mockModuleListQuery({ language: LOCALE_BCP47_TAGS.NL }),
      ),
    ).toBe(`${MOCK_MODULE_LIST_PATH}?${DUTCH_QUERY}`);
  });
});
