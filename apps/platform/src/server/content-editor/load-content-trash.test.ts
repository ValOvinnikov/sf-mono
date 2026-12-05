import { CONTENT_TRASH_ITEM_KIND } from '@platform/constants/content-trash';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_MEDIA_FILENAME } from '@platform/testing/media/fixtures';
import { MOCK_TRASHED_IMAGE_BYTES } from '@platform/testing/media/storage';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';

import { loadContentTrash, loadContentTrashCount } from './load-content-trash';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listTrashedContentDocuments: vi.fn() },
    contentAssets: { listTrashedContentAssets: vi.fn() },
  },
}));

const MOCK_TENANT = mockReadyTenant();
const trashLoadFaker = createMockFaker(8458);
const MOCK_EARLIER_DELETED_AT = trashLoadFaker.date.past();
const MOCK_LATER_DELETED_AT = trashLoadFaker.date.recent();
const MOCK_DELETED_BY = trashLoadFaker.person.fullName();
const { listTrashedContentDocuments } = vi.mocked(queries.contentDocuments);
const { listTrashedContentAssets } = vi.mocked(queries.contentAssets);
const t = makeEnTranslator('contentTrash');

describe(loadContentTrash, () => {
  beforeEach(() => {
    listTrashedContentDocuments.mockResolvedValue([
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: trashLoadFaker.lorem.word(),
        title: null,
        deletedAt: MOCK_EARLIER_DELETED_AT,
        deletedByName: null,
      },
    ]);
    listTrashedContentAssets.mockResolvedValue([
      {
        id: MOCK_CONTENT_ASSET_ID,
        filename: MOCK_MEDIA_FILENAME,
        sizeBytes: MOCK_TRASHED_IMAGE_BYTES,
        deletedAt: MOCK_LATER_DELETED_AT,
        deletedByName: MOCK_DELETED_BY,
      },
    ]);
  });

  it('lists images beside documents, most recently deleted first', async () => {
    const rows = await loadContentTrash(MOCK_TENANT);

    expect(rows.map(({ id }) => id)).toEqual([
      MOCK_CONTENT_ASSET_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    ]);
    expect(rows[0]).toMatchObject({
      itemKind: CONTENT_TRASH_ITEM_KIND.IMAGE,
      title: MOCK_MEDIA_FILENAME,
      kind: t('kindImage'),
      sizeBytes: MOCK_TRASHED_IMAGE_BYTES,
      deletedAt: MOCK_LATER_DELETED_AT,
      deletedByName: MOCK_DELETED_BY,
    });
    expect(rows[1]).toMatchObject({
      itemKind: CONTENT_TRASH_ITEM_KIND.DOCUMENT,
      sizeBytes: undefined,
    });
  });

  it('counts images with documents', async () => {
    await expect(loadContentTrashCount(MOCK_TENANT.id)).resolves.toBe(2);
  });
});
