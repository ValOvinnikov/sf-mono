import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import {
  MODULE_LIST_FILTER,
  MODULE_LIST_SEARCH_PARAM,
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
      [MODULE_LIST_SEARCH_PARAM.USAGE]: MODULE_LIST_FILTER.SEVERAL,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: ` ${MOCK_MODULE_TITLE} `,
    });

    expect(query).toEqual(
      mockModuleListQuery({
        filter: MODULE_LIST_FILTER.SEVERAL,
        search: MOCK_MODULE_TITLE,
      }),
    );
  });

  it('reads the not-translated filter from the status', () => {
    const query = parseModuleListQuery({
      [MODULE_LIST_SEARCH_PARAM.USAGE]: MODULE_LIST_FILTER.ONE,
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: CONTENT_LIST_STATUS.UNTRANSLATED,
    });

    expect(query.filter).toBe(MODULE_LIST_FILTER.UNTRANSLATED);
  });

  it('falls back to every module for an unknown usage', () => {
    expect(
      parseModuleListQuery({
        [MODULE_LIST_SEARCH_PARAM.USAGE]: MOCK_UNKNOWN_USAGE,
      }).filter,
    ).toBe(MODULE_LIST_FILTER.ALL);
  });
});

describe(moduleListHref, () => {
  it('leaves the defaults out of the address', () => {
    expect(moduleListHref(MOCK_MODULE_LIST_PATH, mockModuleListQuery())).toBe(
      MOCK_MODULE_LIST_PATH,
    );
  });

  it.each([MODULE_LIST_FILTER.NONE, MODULE_LIST_FILTER.UNTRANSLATED])(
    'round-trips a %s-filtered, searched list through the address',
    (filter) => {
      const query = mockModuleListQuery({ filter, search: MOCK_MODULE_TITLE });
      const url = new URL(
        moduleListHref(MOCK_MODULE_LIST_PATH, query),
        'https://platform.test',
      );

      expect(
        parseModuleListQuery(Object.fromEntries(url.searchParams)),
      ).toEqual(query);
    },
  );

  it('keeps the chosen content language', () => {
    expect(
      moduleListHref(
        MOCK_MODULE_LIST_PATH,
        mockModuleListQuery({ language: LOCALE_BCP47_TAGS.NL }),
      ),
    ).toBe(`${MOCK_MODULE_LIST_PATH}?${DUTCH_QUERY}`);
  });
});
