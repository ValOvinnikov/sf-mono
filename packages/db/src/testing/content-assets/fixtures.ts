import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import * as schema from '@shinefold/db/schema';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { eq } from 'drizzle-orm';
import { omit } from 'remeda';

const assetFaker = createMockFaker(83461);

export const MOCK_CONTENT_ASSET_ID = `image-${assetFaker.string.alphanumeric(24)}`;
export const MOCK_DOCUMENT_ASSET_MEDIA_TYPE = 'application/pdf';
export const MOCK_EARLIER_CREATED_AT = assetFaker.date.past({
  refDate: MOCK_NOW,
});
export const MOCK_STARTER_IMAGE_URL = '/starter-images/placeholder-logo.svg';
export const MOCK_ALT_TEXT_SEARCH = 'lighthouse';

export function buildTestContentAsset(
  overrides: Partial<TNewContentAsset> = {},
): TNewContentAsset {
  return {
    id: MOCK_CONTENT_ASSET_ID,
    url: assetFaker.internet.url(),
    mediaType: assetFaker.system.mimeType(),
    sizeBytes: assetFaker.number.int({ min: 1, max: 5_000_000 }),
    width: assetFaker.number.int({ min: 1, max: 4000 }),
    height: assetFaker.number.int({ min: 1, max: 4000 }),
    blurPlaceholder: assetFaker.image.dataUri(),
    originalFilename: assetFaker.system.fileName(),
    ...overrides,
  };
}

export function buildTestContentAssetUpload(
  overrides: Partial<TContentAssetUpload> = {},
): TContentAssetUpload {
  return omit(buildTestContentAsset(overrides), ['id']);
}

export async function insertTestContentAsset(
  db: TTestDb,
  tenantId: string,
  {
    createdAt,
    ...overrides
  }: Partial<TNewContentAsset> & { createdAt?: Date } = {},
): Promise<TNewContentAsset> {
  const asset = buildTestContentAsset({
    id: assetFaker.string.uuid(),
    ...overrides,
  });
  await db
    .insert(schema.contentAssets)
    .values({ ...asset, tenantId, createdAt });

  return asset;
}

export async function readTestContentAssets(db: TTestDb, tenantId: string) {
  return db
    .select()
    .from(schema.contentAssets)
    .where(eq(schema.contentAssets.tenantId, tenantId));
}
