import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import {
  MOCK_LINK_TITLE,
  mockContentListEntry,
  mockContentListQuery,
} from '@platform/testing/content-editor/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { range } from 'remeda';

import { toContentListPage } from './content-list-page';

const MOCK_OTHER_TITLE = 'Opening hours';
const PUBLISHED_ROW = mockContentListEntry({
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
});
const DRAFT_ROW = mockContentListEntry({
  title: MOCK_OTHER_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const UNTITLED_ROW = mockContentListEntry({ title: undefined });
const ROWS = [PUBLISHED_ROW, DRAFT_ROW, UNTITLED_ROW];

const toPage = (query = mockContentListQuery(), rows = ROWS) =>
  toContentListPage(rows, query, LOCALE_ISO_CODES.EN);

describe(toContentListPage, () => {
  it('counts each status over the whole list', () => {
    expect(toPage().counts).toEqual({
      [CONTENT_LIST_STATUS.ALL]: 3,
      [CONTENT_LIST_STATUS.PUBLISHED]: 1,
      [CONTENT_LIST_STATUS.DRAFT]: 2,
      [CONTENT_LIST_STATUS.CHANGED]: 0,
    });
  });

  it('narrows the rows to the chosen status', () => {
    const page = toPage(
      mockContentListQuery({ status: CONTENT_LIST_STATUS.PUBLISHED }),
    );

    expect(page.rows).toEqual([PUBLISHED_ROW]);
  });

  it('narrows the rows and the counts to titles holding the search, in any case', () => {
    const page = toPage(
      mockContentListQuery({ search: MOCK_OTHER_TITLE.toUpperCase() }),
    );

    expect(page.rows).toEqual([DRAFT_ROW]);
    expect(page.counts[CONTENT_LIST_STATUS.ALL]).toBe(1);
  });

  it('shows the requested page of a long list', () => {
    const rows = range(0, CONTENT_LIST_PAGE_SIZE + 1).map((index) =>
      mockContentListEntry({ id: String(index), title: MOCK_LINK_TITLE }),
    );

    const page = toPage(mockContentListQuery({ page: 2 }), rows);

    expect(page).toMatchObject({ total: rows.length, page: 2, totalPages: 2 });
    expect(page.rows).toEqual(rows.slice(CONTENT_LIST_PAGE_SIZE));
  });

  it('shows the last page for a page past the end', () => {
    const page = toPage(mockContentListQuery({ page: 9 }));

    expect(page.page).toBe(1);
    expect(page.rows).toEqual(ROWS);
  });
});
