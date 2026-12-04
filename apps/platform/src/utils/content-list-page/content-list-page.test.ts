import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  mockContentListEntry,
  mockContentListQuery,
} from '@platform/testing/content-editor/list-fixtures';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { range } from 'remeda';

import { toContentListPage } from './content-list-page';

const listPageFaker = createMockFaker(8512);
const MOCK_OTHER_TITLE = 'Opening hours';
const MOCK_PUBLISHED_ROW = mockContentListEntry({
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
});
const MOCK_DRAFT_ROW = mockContentListEntry({
  title: MOCK_OTHER_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_UNTITLED_ROW = mockContentListEntry({ title: undefined });
const MOCK_ROWS = [MOCK_PUBLISHED_ROW, MOCK_DRAFT_ROW, MOCK_UNTITLED_ROW];

const MOCK_UNTITLED = 'Untitled entry';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_TRANSLATED_POST = mockContentListEntry({
  id: listPageFaker.string.uuid(),
  language: EN,
  languages: [EN, NL],
});
const MOCK_UNTRANSLATED_POST = mockContentListEntry({
  id: listPageFaker.string.uuid(),
  language: EN,
  languages: [EN],
});
const MOCK_DUTCH_POST = mockContentListEntry({
  id: listPageFaker.string.uuid(),
  language: NL,
  languages: [EN, NL],
});
const MOCK_SHARED_MISSING_DUTCH = mockContentListEntry({
  id: listPageFaker.string.uuid(),
  languages: [EN, NL],
  missingLanguages: [NL],
});
const MOCK_LANGUAGE_ROWS = [
  MOCK_TRANSLATED_POST,
  MOCK_UNTRANSLATED_POST,
  MOCK_DUTCH_POST,
  MOCK_SHARED_MISSING_DUTCH,
];

const toPage = (
  query = mockContentListQuery(),
  rows = MOCK_ROWS,
  shownLanguage: TLocaleIsoCode = EN,
  isMultilingual = true,
) =>
  toContentListPage(rows, query, {
    locale: EN,
    untitledTitle: () => MOCK_UNTITLED,
    defaultLanguage: EN,
    shownLanguage,
    isMultilingual,
  });

describe(toContentListPage, () => {
  it('counts each status over the whole list', () => {
    expect(toPage().counts).toEqual({
      [CONTENT_LIST_STATUS.ALL]: 3,
      [CONTENT_LIST_STATUS.PUBLISHED]: 1,
      [CONTENT_LIST_STATUS.DRAFT]: 2,
      [CONTENT_LIST_STATUS.CHANGED]: 0,
      [CONTENT_LIST_STATUS.SCHEDULED]: 0,
      [CONTENT_LIST_STATUS.UNTRANSLATED]: 0,
    });
  });

  it('narrows the rows to the chosen status', () => {
    const page = toPage(
      mockContentListQuery({ status: CONTENT_LIST_STATUS.PUBLISHED }),
    );

    expect(page.rows).toEqual([MOCK_PUBLISHED_ROW]);
  });

  it('narrows the rows to scheduled posts and counts them', () => {
    const scheduledRow = mockContentListEntry({
      status: CONTENT_DOCUMENT_STATUS.SCHEDULED,
    });
    const page = toPage(
      mockContentListQuery({ status: CONTENT_LIST_STATUS.SCHEDULED }),
      [...MOCK_ROWS, scheduledRow],
    );

    expect(page.rows).toEqual([scheduledRow]);
    expect(page.counts[CONTENT_LIST_STATUS.SCHEDULED]).toBe(1);
  });

  it('narrows the rows and the counts to titles holding the search, in any case', () => {
    const page = toPage(
      mockContentListQuery({ search: MOCK_OTHER_TITLE.toUpperCase() }),
    );

    expect(page.rows).toEqual([MOCK_DRAFT_ROW]);
    expect(page.counts[CONTENT_LIST_STATUS.ALL]).toBe(1);
  });

  it('finds an untitled document by its untitled wording', () => {
    const page = toPage(mockContentListQuery({ search: MOCK_UNTITLED }));

    expect(page.rows).toEqual([MOCK_UNTITLED_ROW]);
  });

  it('keeps the section’s size when the search narrows the rows', () => {
    const page = toPage(mockContentListQuery({ search: MOCK_OTHER_TITLE }));

    expect(page.sectionTotal).toBe(MOCK_ROWS.length);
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
    expect(page.rows).toEqual(MOCK_ROWS);
  });

  describe('in a language other than the default', () => {
    it('lists that language’s documents and every shared one', () => {
      const page = toPage(mockContentListQuery(), MOCK_LANGUAGE_ROWS, NL);

      expect(page.rows).toEqual([MOCK_DUTCH_POST, MOCK_SHARED_MISSING_DUTCH]);
      expect(page.translationLanguage).toBe(NL);
    });

    it('lists what has no version or values in that language as not translated', () => {
      const page = toPage(
        mockContentListQuery({ status: CONTENT_LIST_STATUS.UNTRANSLATED }),
        MOCK_LANGUAGE_ROWS,
        NL,
      );

      expect(page.rows).toEqual([
        MOCK_UNTRANSLATED_POST,
        MOCK_SHARED_MISSING_DUTCH,
      ]);
      expect(page.counts[CONTENT_LIST_STATUS.UNTRANSLATED]).toBe(2);
    });

    it('treats a not-translated filter as all on a list kept in one language', () => {
      const page = toPage(
        mockContentListQuery({ status: CONTENT_LIST_STATUS.UNTRANSLATED }),
        MOCK_LANGUAGE_ROWS,
        NL,
        false,
      );

      expect(page.status).toBe(CONTENT_LIST_STATUS.ALL);
      expect(page.translationLanguage).toBeUndefined();
    });
  });

  describe('in the default language', () => {
    it('lists only the default language’s documents', () => {
      const page = toPage(mockContentListQuery(), MOCK_LANGUAGE_ROWS);

      expect(page.rows).toEqual([
        MOCK_TRANSLATED_POST,
        MOCK_UNTRANSLATED_POST,
        MOCK_SHARED_MISSING_DUTCH,
      ]);
      expect(page.translationLanguage).toBeUndefined();
    });

    it('treats a not-translated filter as all', () => {
      const page = toPage(
        mockContentListQuery({ status: CONTENT_LIST_STATUS.UNTRANSLATED }),
        MOCK_LANGUAGE_ROWS,
      );

      expect(page.status).toBe(CONTENT_LIST_STATUS.ALL);
      expect(page.counts[CONTENT_LIST_STATUS.UNTRANSLATED]).toBe(0);
    });
  });
});
