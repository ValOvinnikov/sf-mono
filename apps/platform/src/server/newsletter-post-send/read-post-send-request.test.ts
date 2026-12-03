import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { readPostSendRequest } from './read-post-send-request';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

const { getContentDocument } = vi.mocked(queries.contentDocuments);

describe(readPostSendRequest, () => {
  it('reads a post with a published copy as published', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockPostDocument() }),
    );

    await expect(
      readPostSendRequest(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID),
    ).resolves.toEqual({ postId: MOCK_CONTENT_DOCUMENT_ID, isPublished: true });
    expect(getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it('reads a post that was never published as unpublished', async () => {
    getContentDocument.mockResolvedValueOnce(undefined);

    await expect(
      readPostSendRequest(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID),
    ).resolves.toEqual({
      postId: MOCK_CONTENT_DOCUMENT_ID,
      isPublished: false,
    });
  });

  it('never reads a published document that is not a post as a published post', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockLinkDocument() }),
    );

    const { isPublished } = await readPostSendRequest(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    expect(isPublished).toBe(false);
  });
});
