import { MEDIA_LOG } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { queries } from '@shinefold/db';
import {
  MOCK_CONTENT_ASSET_ID,
  mockContentAssetRow,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@shinefold/db/testing/content-documents/fixtures';

import { getFieldImagesAction } from './get-field-images-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { listContentAssetsByIds: vi.fn() } },
}));

const MOCK_ROW = mockContentAssetRow(MOCK_TENANT_ID);
const MOCK_REFERENCE_IDS = [
  MOCK_CONTENT_ASSET_ID,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_ASSET_ID,
];

const { listContentAssetsByIds } = vi.mocked(queries.contentAssets);

const getImages = (referenceIds = MOCK_REFERENCE_IDS) =>
  getFieldImagesAction({ tenantId: MOCK_TENANT_ID, referenceIds });

describe(getFieldImagesAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockContentEditorContext(),
    );
    listContentAssetsByIds.mockResolvedValue([MOCK_ROW]);
  });

  it('fetches each image the document refers to once, and answers which it asked for', async () => {
    await expect(getImages()).resolves.toEqual({
      isLoaded: true,
      askedIds: [MOCK_CONTENT_ASSET_ID],
      images: [expect.objectContaining({ id: MOCK_ROW.id })],
    });
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(listContentAssetsByIds).toHaveBeenCalledWith(MOCK_TENANT_ID, [
      MOCK_CONTENT_ASSET_ID,
    ]);
  });

  it('counts only distinct image ids against its limit', async () => {
    const longBody = [
      ...Array.from({ length: 600 }, () => MOCK_CONTENT_DOCUMENT_ID),
      ...Array.from({ length: 600 }, () => MOCK_CONTENT_ASSET_ID),
    ];

    await expect(getImages(longBody)).resolves.toMatchObject({
      isLoaded: true,
      askedIds: [MOCK_CONTENT_ASSET_ID],
    });
  });

  it('loads nothing for a malformed site id', async () => {
    await expect(
      getFieldImagesAction({ tenantId: '', referenceIds: [] }),
    ).resolves.toEqual({ isLoaded: false });
    expect(listContentAssetsByIds).not.toHaveBeenCalled();
  });

  it('logs and loads nothing when the images cannot be read', async () => {
    listContentAssetsByIds.mockRejectedValueOnce(new Error());

    await expect(getImages()).resolves.toEqual({ isLoaded: false });
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.FIELD_IMAGES_FAILED,
      expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
    );
  });
});
