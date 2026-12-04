import { MOCK_MEDIA_SEARCH } from '@platform/testing/media/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { isMediaLibraryEmpty } from './is-media-library-empty';

vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { listContentAssetsPage: vi.fn() } },
}));

const { listContentAssetsPage } = vi.mocked(queries.contentAssets);

const MOCK_EMPTY_FILTER = {
  tenantId: MOCK_TENANT_ID,
  search: '',
  usage: MEDIA_USAGE.UNUSED,
  total: 0,
};

describe(isMediaLibraryEmpty, () => {
  it('is not empty while the list shows an image', async () => {
    await expect(
      isMediaLibraryEmpty({ ...MOCK_EMPTY_FILTER, total: 1 }),
    ).resolves.toBe(false);
    expect(listContentAssetsPage).not.toHaveBeenCalled();
  });

  it('is empty when the unfiltered list is', async () => {
    await expect(
      isMediaLibraryEmpty({ ...MOCK_EMPTY_FILTER, usage: MEDIA_USAGE.ALL }),
    ).resolves.toBe(true);
    expect(listContentAssetsPage).not.toHaveBeenCalled();
  });

  it('is not asked about while a search finds nothing', async () => {
    await expect(
      isMediaLibraryEmpty({ ...MOCK_EMPTY_FILTER, search: MOCK_MEDIA_SEARCH }),
    ).resolves.toBe(false);
    expect(listContentAssetsPage).not.toHaveBeenCalled();
  });

  it.each([
    { scenario: 'holds images', libraryTotal: 1, isEmpty: false },
    { scenario: 'holds none', libraryTotal: 0, isEmpty: true },
  ])(
    'asks the whole library when a filter finds none and it $scenario',
    async ({ libraryTotal, isEmpty }) => {
      listContentAssetsPage.mockResolvedValueOnce({
        rows: [],
        total: libraryTotal,
      });

      await expect(isMediaLibraryEmpty(MOCK_EMPTY_FILTER)).resolves.toBe(
        isEmpty,
      );
      expect(listContentAssetsPage).toHaveBeenCalledWith(MOCK_TENANT_ID, {
        search: '',
        sort: MEDIA_SORT.NEWEST,
        usage: MEDIA_USAGE.ALL,
        page: 1,
        pageSize: 1,
      });
    },
  );
});
