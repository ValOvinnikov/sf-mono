import {
  MOCK_PAGE_TREE_PATH,
  mockPageId,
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
const { DE, EN, NL } = LOCALE_ISO_CODES;

const MOCK_GUIDE = mockPageListRow({
  language: DE,
  hasSectionNavigation: true,
});
const MOCK_CHAPTER = mockPageListRow({
  language: DE,
  parentId: MOCK_GUIDE.id,
});
const MOCK_PLAIN_PAGE = mockPageListRow();
const MOCK_HOME = mockPageListRow({
  type: 'page_home',
  hasSectionNavigation: true,
});
const MOCK_TRANSLATION_GROUP_ID = mockPageId();
const MOCK_ENGLISH_GUIDE = mockPageListRow({
  hasSectionNavigation: true,
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
});
const MOCK_DUTCH_GUIDE = mockPageListRow({
  language: NL,
  hasSectionNavigation: true,
  translationGroupId: MOCK_TRANSLATION_GROUP_ID,
});
const MOCK_DUTCH_CHAPTER = mockPageListRow({
  language: NL,
  parentId: MOCK_DUTCH_GUIDE.id,
});

describe(loadGuide, () => {
  beforeEach(() => {
    vi.mocked(queries.contentDocuments.listPageRows).mockResolvedValue([
      MOCK_GUIDE,
      MOCK_CHAPTER,
      MOCK_PLAIN_PAGE,
      MOCK_HOME,
      MOCK_ENGLISH_GUIDE,
      MOCK_DUTCH_GUIDE,
      MOCK_DUTCH_CHAPTER,
    ]);
  });

  it('reads the guide with its chapters in its own language', async () => {
    const guide = await loadGuide(
      MOCK_TENANT,
      MOCK_GUIDE.id,
      MOCK_PAGE_TREE_PATH,
      EN,
    );

    expect(guide?.children.map(({ id }) => id)).toEqual([MOCK_CHAPTER.id]);
  });

  it("reads the chosen language's version of the guide with its chapters", async () => {
    const guide = await loadGuide(
      MOCK_TENANT,
      MOCK_ENGLISH_GUIDE.id,
      MOCK_PAGE_TREE_PATH,
      NL,
    );

    expect(guide?.id).toBe(MOCK_DUTCH_GUIDE.id);
    expect(guide?.children.map(({ id }) => id)).toEqual([
      MOCK_DUTCH_CHAPTER.id,
    ]);
  });

  it.each([
    ['a page with no sidebar', MOCK_PLAIN_PAGE.id],
    ['a page that is not a landing page', MOCK_HOME.id],
    ['a page that is not there', 'missing'],
  ])('finds no guide for %s', async (_, id) => {
    await expect(
      loadGuide(MOCK_TENANT, id, MOCK_PAGE_TREE_PATH, EN),
    ).resolves.toBeUndefined();
  });
});
