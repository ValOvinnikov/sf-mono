import { MEDIA_LOG } from '@platform/constants/media';
import { revalidateContent } from '@platform/server/content/revalidate-content';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  MOCK_LINK_TYPE_NAME,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockMediaImageDetails } from '@platform/testing/media/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentAssetUse } from '@shinefold/db/queries/content-assets';

import { revalidateAssetUsers } from './revalidate-asset-users';

vi.mock('@platform/server/content/revalidate-content', () => ({
  revalidateContent: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentAssets: { listContentAssetUses: vi.fn() },
    contentDocuments: { getContentDocument: vi.fn() },
  },
}));

const usersFaker = createMockFaker(8451);
const MOCK_DRAFT_ONLY_ID = usersFaker.string.uuid();
const { id: MOCK_ASSET_ID } = mockMediaImageDetails();
const MOCK_PUBLISHED_DOCUMENT = mockLinkDocument();

const mockAssetUse = (
  overrides: Partial<TContentAssetUse> = {},
): TContentAssetUse => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  type: MOCK_LINK_TYPE_NAME,
  language: undefined,
  title: MOCK_LINK_TITLE,
  isUsedByPublishedCopy: true,
  ...overrides,
});

const { listContentAssetUses } = vi.mocked(queries.contentAssets);
const { getContentDocument } = vi.mocked(queries.contentDocuments);

describe(revalidateAssetUsers, () => {
  beforeEach(() => {
    listContentAssetUses.mockResolvedValue([
      mockAssetUse(),
      mockAssetUse({ id: MOCK_DRAFT_ONLY_ID, isUsedByPublishedCopy: false }),
    ]);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_PUBLISHED_DOCUMENT }),
    );
  });

  it('tells the site about each document whose published copy uses the image', async () => {
    await revalidateAssetUsers(MOCK_TENANT_ID, MOCK_ASSET_ID);

    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );
    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.UPDATE,
      before: MOCK_PUBLISHED_DOCUMENT,
      after: MOCK_PUBLISHED_DOCUMENT,
    });
  });

  it('skips a document whose published copy is gone', async () => {
    getContentDocument.mockResolvedValueOnce(undefined);

    await revalidateAssetUsers(MOCK_TENANT_ID, MOCK_ASSET_ID);

    expect(revalidateContent).not.toHaveBeenCalled();
  });

  it('logs a failed lookup and resolves', async () => {
    listContentAssetUses.mockRejectedValueOnce(new Error());

    await expect(
      revalidateAssetUsers(MOCK_TENANT_ID, MOCK_ASSET_ID),
    ).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.USERS_REVALIDATE_FAILED,
      expect.objectContaining({ assetId: MOCK_ASSET_ID }),
    );
  });
});
