import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import { insertTestContentAsset } from '@shinefold/db/testing/content-assets/fixtures';
import {
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  MOCK_TITLE_PATH_BY_TYPE,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestReferrer } from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { sortBy } from 'remeda';

import { listContentAssetUses } from './list-content-asset-uses';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

const PUBLISHED_PAGE_ID = crypto.randomUUID();
const DRAFT_PAGE_ID = crypto.randomUUID();
let assetId: string;

beforeEach(async () => {
  ({ id: assetId } = await insertTestContentAsset(db(), tenant().id));
});

async function usesOf(tenantId = tenant().id) {
  return listContentAssetUses(tenantId, assetId, MOCK_TITLE_PATH_BY_TYPE);
}

describe(listContentAssetUses, () => {
  it('lists every document whose draft or published copy uses the image, once each', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: PUBLISHED_PAGE_ID,
      publishedToIds: [assetId],
      draftToIds: [assetId],
    });
    await insertTestReferrer(db(), tenant().id, {
      id: DRAFT_PAGE_ID,
      publishedToIds: [],
      draftToIds: [assetId],
    });

    const uses = await usesOf();

    expect(
      uses.map(({ id, isUsedByPublishedCopy }) => ({
        id,
        isUsedByPublishedCopy,
      })),
    ).toEqual(
      sortBy(
        [
          { id: PUBLISHED_PAGE_ID, isUsedByPublishedCopy: true },
          { id: DRAFT_PAGE_ID, isUsedByPublishedCopy: false },
        ],
        ({ id }) => id,
      ),
    );
  });

  it('gives each document its type, language and preview title', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: PUBLISHED_PAGE_ID,
      publishedToIds: [assetId],
      overrides: { language: LOCALE_ISO_CODES.NL },
    });

    const [use] = await usesOf();

    expect(use).toMatchObject({
      type: MOCK_CONTENT_DOCUMENT_TYPE,
      language: LOCALE_ISO_CODES.NL,
      title: expect.any(String),
    });
  });

  it('leaves out a document in the trash', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: PUBLISHED_PAGE_ID,
      publishedToIds: [assetId],
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(usesOf()).resolves.toEqual([]);
  });

  it('lists nothing for another tenant’s image with the same id', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestReferrer(db(), tenant().id, {
      id: PUBLISHED_PAGE_ID,
      publishedToIds: [assetId],
    });

    await expect(usesOf(otherTenantId)).resolves.toEqual([]);
  });
});
