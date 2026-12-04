import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { loadAddedPageForest } from './added-page-forest';

vi.mock('server-only', () => ({}));
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { listPageRows: vi.fn() } },
}));

const MOCK_TENANT = mockReadyTenant();
const MOCK_ENGLISH_GUIDE = mockPageListRow({ hasSectionNavigation: true });
const MOCK_DUTCH_GUIDE = mockPageListRow({
  language: LOCALE_ISO_CODES.NL,
  hasSectionNavigation: true,
});
const MOCK_DUTCH_CHAPTER = mockPageListRow({
  language: LOCALE_ISO_CODES.NL,
  parentId: MOCK_DUTCH_GUIDE.id,
});

const topLevelIds = async (pageId: string) =>
  (await loadAddedPageForest(MOCK_TENANT, pageId)).map(({ id }) => id);

describe(loadAddedPageForest, () => {
  beforeEach(() => {
    vi.mocked(queries.contentDocuments.listPageRows).mockResolvedValue([
      MOCK_ENGLISH_GUIDE,
      MOCK_DUTCH_GUIDE,
      MOCK_DUTCH_CHAPTER,
    ]);
  });

  it('builds the forest in the language of the page it is asked about', async () => {
    await expect(topLevelIds(MOCK_DUTCH_CHAPTER.id)).resolves.toEqual([
      MOCK_DUTCH_GUIDE.id,
    ]);
  });

  it('builds the forest in the site language for a page it cannot find', async () => {
    await expect(topLevelIds(mockPageId())).resolves.toEqual([
      MOCK_ENGLISH_GUIDE.id,
    ]);
  });
});
