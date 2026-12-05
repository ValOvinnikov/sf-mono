import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { loadPageFamily } from './load-page-family';

vi.mock('@shinefold/db');

const MOCK_TENANT = mockReadyTenant();
const MOCK_TOP = mockPageListRow();
const MOCK_CHAPTER = mockPageListRow({ parentId: MOCK_TOP.id });
const MOCK_PAGE = mockPageListRow({ parentId: MOCK_CHAPTER.id });
const MOCK_HOME = mockPageListRow({ type: 'page_home' });

describe(loadPageFamily, () => {
  beforeEach(() => {
    vi.mocked(queries.contentDocuments.listPageRows).mockResolvedValue([
      MOCK_TOP,
      MOCK_CHAPTER,
      MOCK_PAGE,
      MOCK_HOME,
    ]);
  });

  it('reads a page you added with the pages under it, guide or not', async () => {
    const top = await loadPageFamily(MOCK_TENANT, MOCK_TOP.id);

    expect(
      top?.children.map(({ id, children }) => [
        id,
        children.map((page) => page.id),
      ]),
    ).toStrictEqual([[MOCK_CHAPTER.id, [MOCK_PAGE.id]]]);
  });

  it('reads nothing for a page the site keeps for you', async () => {
    await expect(
      loadPageFamily(MOCK_TENANT, MOCK_HOME.id),
    ).resolves.toBeUndefined();
  });
});
