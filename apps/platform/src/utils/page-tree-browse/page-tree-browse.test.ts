import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { PAGE_TREE_SORT } from '@platform/constants/page-tree';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import {
  asListedPages,
  countPageStatuses,
  flattenPages,
  matchesPageSearch,
  sortTopLevelPages,
} from './page-tree-browse';

const { ALL, DRAFT, CHANGED, UNTRANSLATED } = CONTENT_LIST_STATUS;
const MOCK_NINTH_TITLE = 'Page 9';
const MOCK_TENTH_TITLE = 'Page 10';
const MOCK_ADDRESS = '/pricing';
const MOCK_OLDER = new Date(2026, 0, 1);
const MOCK_NEWER = new Date(2026, 5, 1);

const MOCK_DRAFT_CHILD = mockPageTreeRow({
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
  missingLanguages: [LOCALE_ISO_CODES.NL],
});
const MOCK_PARENT = mockPageTreeRow({
  status: CONTENT_DOCUMENT_STATUS.CHANGED,
  children: [MOCK_DRAFT_CHILD],
});
const MOCK_PUBLISHED = mockPageTreeRow({ address: MOCK_ADDRESS });
const MOCK_ROWS = [MOCK_PARENT, MOCK_PUBLISHED];

const titleOf = ({ title }: TPageTreeRow) => title ?? '';

const titles = (rows: readonly TPageTreeRow[]) => rows.map(titleOf);

describe(asListedPages, () => {
  const MOCK_LIST_PATH = '/content/pages';
  const MOCK_GUIDE = mockPageTreeRow({
    isGuide: true,
    status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
    children: [mockPageTreeRow({ status: CONTENT_DOCUMENT_STATUS.DRAFT })],
  });

  it('lists a guide as one Changed row that opens the guide', () => {
    const [guide] = asListedPages([MOCK_GUIDE], MOCK_LIST_PATH);

    expect(guide).toMatchObject({
      status: CONTENT_DOCUMENT_STATUS.CHANGED,
      href: guideHref(MOCK_LIST_PATH, MOCK_GUIDE.id),
      children: [],
    });
  });

  it('keeps other pages and their sub-pages as they are', () => {
    expect(asListedPages(MOCK_ROWS, MOCK_LIST_PATH)).toEqual(MOCK_ROWS);
  });
});

describe(flattenPages, () => {
  it('lists every page with the pages it lives under', () => {
    expect(flattenPages(MOCK_ROWS)).toEqual([
      { row: MOCK_PARENT, ancestors: [] },
      { row: MOCK_DRAFT_CHILD, ancestors: [MOCK_PARENT] },
      { row: MOCK_PUBLISHED, ancestors: [] },
    ]);
  });
});

describe(countPageStatuses, () => {
  it('counts each status with sub-pages included', () => {
    expect(
      countPageStatuses(flattenPages(MOCK_ROWS), [
        ALL,
        DRAFT,
        CHANGED,
        UNTRANSLATED,
      ]),
    ).toEqual({ [ALL]: 3, [DRAFT]: 1, [CHANGED]: 1, [UNTRANSLATED]: 1 });
  });
});

describe(matchesPageSearch, () => {
  const matches = matchesPageSearch({
    search: MOCK_ADDRESS.slice(1, 5).toUpperCase(),
    locale: LOCALE_ISO_CODES.EN,
    titleOf,
  });

  it('finds a page by its address, ignoring case', () => {
    expect(matches({ row: MOCK_PUBLISHED, ancestors: [] })).toBe(true);
    expect(matches({ row: MOCK_PARENT, ancestors: [] })).toBe(false);
  });
});

describe(sortTopLevelPages, () => {
  const MOCK_NINTH = mockPageTreeRow({
    title: MOCK_NINTH_TITLE,
    updatedAt: MOCK_OLDER,
  });
  const MOCK_TENTH = mockPageTreeRow({
    title: MOCK_TENTH_TITLE,
    updatedAt: MOCK_NEWER,
  });

  it.each([
    {
      sort: PAGE_TREE_SORT.TITLE,
      expected: [MOCK_NINTH_TITLE, MOCK_TENTH_TITLE],
    },
    {
      sort: PAGE_TREE_SORT.UPDATED,
      expected: [MOCK_TENTH_TITLE, MOCK_NINTH_TITLE],
    },
  ])('puts pages in $sort order', ({ sort, expected }) => {
    expect(titles(sortTopLevelPages([MOCK_TENTH, MOCK_NINTH], sort))).toEqual(
      expected,
    );
    expect(titles(sortTopLevelPages([MOCK_NINTH, MOCK_TENTH], sort))).toEqual(
      expected,
    );
  });
});
