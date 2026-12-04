import {
  MOCK_PAGE_TREE_PATH,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { loadGuide } from './load-guide';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listPageRows: vi.fn() },
    tenants: { selectLiveLocalesWithin: vi.fn(() => []) },
  },
}));

const MOCK_TENANT = mockReadyTenant();
const MOCK_GUIDE = mockPageListRow({
  language: LOCALE_ISO_CODES.DE,
  hasSectionNavigation: true,
});
const MOCK_CHAPTER = mockPageListRow({
  language: LOCALE_ISO_CODES.DE,
  parentId: MOCK_GUIDE.id,
});
const MOCK_PLAIN_PAGE = mockPageListRow();
const MOCK_HOME = mockPageListRow({
  type: 'page_home',
  hasSectionNavigation: true,
});

describe(loadGuide, () => {
  beforeEach(() => {
    vi.mocked(queries.contentDocuments.listPageRows).mockResolvedValue([
      MOCK_GUIDE,
      MOCK_CHAPTER,
      MOCK_PLAIN_PAGE,
      MOCK_HOME,
    ]);
  });

  it('reads the guide with its chapters in its own language', async () => {
    const guide = await loadGuide(
      MOCK_TENANT,
      MOCK_GUIDE.id,
      MOCK_PAGE_TREE_PATH,
    );

    expect(guide?.children.map(({ id }) => id)).toEqual([MOCK_CHAPTER.id]);
  });

  it.each([
    ['a page with no sidebar', MOCK_PLAIN_PAGE.id],
    ['a page that is not a landing page', MOCK_HOME.id],
    ['a page that is not there', 'missing'],
  ])('finds no guide for %s', async (_, id) => {
    await expect(
      loadGuide(MOCK_TENANT, id, MOCK_PAGE_TREE_PATH),
    ).resolves.toBeUndefined();
  });
});
