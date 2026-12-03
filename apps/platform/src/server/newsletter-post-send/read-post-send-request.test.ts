import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockPostSendRequest } from '@platform/testing/content-editor/post-newsletter-fixtures';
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
    ).resolves.toEqual(mockPostSendRequest());
    expect(getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it.each([
    { copy: 'no published copy', stored: undefined },
    {
      copy: 'a published copy that is not a post',
      stored: mockStoredContentDocument({ document: mockLinkDocument() }),
    },
  ])('reads a post with $copy as unpublished', async ({ stored }) => {
    getContentDocument.mockResolvedValueOnce(stored);

    await expect(
      readPostSendRequest(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID),
    ).resolves.toEqual(mockPostSendRequest({ isPublished: false }));
  });
});
