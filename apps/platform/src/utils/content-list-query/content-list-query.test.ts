import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { DUTCH_QUERY } from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_LIST_PATH,
  mockContentListQuery,
} from '@platform/testing/content-editor/list-fixtures';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';

import { contentListHref, parseContentListQuery } from './content-list-query';

const MOCK_PAGE = 3;
const MOCK_UNKNOWN_STATUS = 'SOMETIME';

describe(parseContentListQuery, () => {
  it('reads an empty query as every status, unsearched, on the first page', () => {
    expect(parseContentListQuery({})).toEqual(mockContentListQuery());
  });

  it('reads the status, search and page from the URL', () => {
    const query = parseContentListQuery({
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: CONTENT_LIST_STATUS.CHANGED,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: ` ${MOCK_LINK_TITLE} `,
      [CONTENT_LIST_SEARCH_PARAM.PAGE]: String(MOCK_PAGE),
    });

    expect(query).toEqual(
      mockContentListQuery({
        status: CONTENT_LIST_STATUS.CHANGED,
        search: MOCK_LINK_TITLE,
        page: MOCK_PAGE,
      }),
    );
  });

  it('falls back to every status for an unknown one', () => {
    const query = parseContentListQuery({
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: MOCK_UNKNOWN_STATUS,
    });

    expect(query.status).toBe(CONTENT_LIST_STATUS.ALL);
  });
});

describe(contentListHref, () => {
  it('leaves the defaults out of the address', () => {
    expect(
      contentListHref(MOCK_CONTENT_LIST_PATH, mockContentListQuery()),
    ).toBe(MOCK_CONTENT_LIST_PATH);
  });

  it('round-trips a filtered, searched page through the address', () => {
    const query = mockContentListQuery({
      status: CONTENT_LIST_STATUS.PUBLISHED,
      search: MOCK_LINK_TITLE,
      page: MOCK_PAGE,
    });
    const url = new URL(
      contentListHref(MOCK_CONTENT_LIST_PATH, query),
      'https://platform.test',
    );

    expect(parseContentListQuery(Object.fromEntries(url.searchParams))).toEqual(
      query,
    );
  });

  it('keeps the chosen content language', () => {
    expect(
      contentListHref(
        MOCK_CONTENT_LIST_PATH,
        mockContentListQuery({ language: LOCALE_BCP47_TAGS.NL }),
      ),
    ).toBe(`${MOCK_CONTENT_LIST_PATH}?${DUTCH_QUERY}`);
  });
});
