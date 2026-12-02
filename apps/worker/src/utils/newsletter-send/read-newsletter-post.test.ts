import { getContentAsset } from '@shinefold/db/queries/content-assets';
import { mockContentAssetRow } from '@shinefold/db/testing/content-assets/fixtures';
import {
  MOCK_POST_COVER_ASSET_ID,
  MOCK_POST_COVER_PATH,
  MOCK_POST_ID,
  mockStorePost,
} from '@worker/testing/post/fixtures';
import {
  MOCK_TENANT_DOMAIN,
  MOCK_TENANT_ID,
  mockPostgresTenant,
} from '@worker/testing/tenant/fixtures';
import { readStorePost } from '@worker/utils/tenant-content/read-store-post';

import { readStoreNewsletterPost } from './read-newsletter-post';

vi.mock('@shinefold/db/queries/content-assets');
vi.mock('@worker/utils/tenant-content/read-store-post');

const MOCK_BLOB_URL = `https://store.blob.vercel-storage.com${MOCK_POST_COVER_PATH}`;
const storeTenant = mockPostgresTenant();
const storePost = mockStorePost();

function arrangeCoverUrl(url: string) {
  vi.mocked(getContentAsset).mockResolvedValue(
    mockContentAssetRow(MOCK_TENANT_ID, { url }),
  );
}

function runRead() {
  return readStoreNewsletterPost(storeTenant, MOCK_POST_ID);
}

describe(readStoreNewsletterPost, () => {
  beforeEach(() => {
    vi.mocked(readStorePost).mockResolvedValue(storePost);
    arrangeCoverUrl(MOCK_BLOB_URL);
  });

  it('shapes the stored post for the email with its cover image', async () => {
    await expect(runRead()).resolves.toMatchObject({
      title: storePost.title,
      slug: storePost.slug?.current,
      coverImageUrl: MOCK_BLOB_URL,
      publishedAt: storePost.publishedAt,
      isSendToSubscribersOn: true,
    });
    expect(getContentAsset).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_POST_COVER_ASSET_ID,
    );
  });

  it('makes a starter placeholder’s site path absolute on the tenant’s site', async () => {
    arrangeCoverUrl(MOCK_POST_COVER_PATH);

    await expect(runRead()).resolves.toMatchObject({
      coverImageUrl: `https://${MOCK_TENANT_DOMAIN}${MOCK_POST_COVER_PATH}`,
    });
  });

  it('leaves the cover image out when the post has none', async () => {
    vi.mocked(readStorePost).mockResolvedValue(
      mockStorePost({ heroImage: undefined }),
    );

    await expect(runRead()).resolves.toMatchObject({
      coverImageUrl: undefined,
    });
    expect(getContentAsset).not.toHaveBeenCalled();
  });

  it('leaves the cover image out when its asset is gone', async () => {
    vi.mocked(getContentAsset).mockResolvedValue(undefined);

    await expect(runRead()).resolves.toMatchObject({
      coverImageUrl: undefined,
    });
  });

  it('reports the send-to-subscribers switch off', async () => {
    vi.mocked(readStorePost).mockResolvedValue(
      mockStorePost({ sendToSubscribers: false }),
    );

    await expect(runRead()).resolves.toMatchObject({
      isSendToSubscribersOn: false,
    });
  });

  it('returns nothing for an unpublished post', async () => {
    vi.mocked(readStorePost).mockResolvedValue(undefined);

    await expect(runRead()).resolves.toBeUndefined();
  });
});
