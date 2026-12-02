import { MOCK_POST_ID, mockStorePost } from '@worker/testing/post/fixtures';
import { MOCK_PUBLISHED_AT } from '@worker/testing/scheduled-post/fixtures';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';
import { readStorePost } from '@worker/utils/tenant-content/read-store-post';

import { readStorePostPublishedAt } from './read-post-published-at';

vi.mock('@worker/utils/tenant-content/read-store-post');

describe(readStorePostPublishedAt, () => {
  it('returns the stored post’s publish date', async () => {
    vi.mocked(readStorePost).mockResolvedValue(
      mockStorePost({ publishedAt: MOCK_PUBLISHED_AT }),
    );

    await expect(
      readStorePostPublishedAt(MOCK_TENANT_ID, MOCK_POST_ID),
    ).resolves.toBe(MOCK_PUBLISHED_AT);
    expect(readStorePost).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_POST_ID,
    );
  });

  it('returns nothing for an unpublished post', async () => {
    vi.mocked(readStorePost).mockResolvedValue(undefined);

    await expect(
      readStorePostPublishedAt(MOCK_TENANT_ID, MOCK_POST_ID),
    ).resolves.toBeUndefined();
  });
});
