import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { getContentDocument } from '@shinefold/db/queries/content-documents';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';
import { MOCK_POST_ID, mockStorePost } from '@worker/testing/post/fixtures';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';

import { readStorePost } from './read-store-post';

vi.mock('@shinefold/db/queries/content-documents');

function arrangeDocument(document: TContentDocument) {
  vi.mocked(getContentDocument).mockResolvedValue({
    document,
    revision: 1,
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
  });
}

function runRead() {
  return readStorePost(MOCK_TENANT_ID, MOCK_POST_ID);
}

describe(readStorePost, () => {
  it('returns the post’s published copy', async () => {
    const post = mockStorePost();
    arrangeDocument(post);

    await expect(runRead()).resolves.toEqual(post);
    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_POST_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it('returns nothing for a post with no published copy', async () => {
    vi.mocked(getContentDocument).mockResolvedValue(undefined);

    await expect(runRead()).resolves.toBeUndefined();
  });

  it('returns nothing for a document that is not a post', async () => {
    arrangeDocument({ _id: MOCK_POST_ID, _type: 'page_landing' });

    await expect(runRead()).resolves.toBeUndefined();
  });
});
