import * as schema from '@shinefold/db/schema';
import type {
  TContentAssetRow,
  TNewContentAsset,
} from '@shinefold/db/schema/content-assets';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { eq } from 'drizzle-orm';

const assetFaker = createMockFaker(83461);

export const MOCK_CONTENT_ASSET_ID = `image-${assetFaker.string.alphanumeric(24)}`;
export const MOCK_DOCUMENT_ASSET_MEDIA_TYPE = 'application/pdf';
export const MOCK_EARLIER_CREATED_AT = assetFaker.date.past({
  refDate: MOCK_NOW,
});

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

export function mockContentAssetRow(
  tenantId: string,
  overrides: Partial<TContentAssetRow> = {},
): TContentAssetRow {
  const { width, height, blurPlaceholder, ...asset } = buildTestContentAsset();

  return {
    ...asset,
    tenantId,
    width: width ?? null,
    height: height ?? null,
    blurPlaceholder: blurPlaceholder ?? null,
    altText: null,
    focalX: null,
    focalY: null,
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    createdBy: null,
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

export async function readTestContentAssets(db: TTestDb, tenantId: string) {
  return db
    .select()
    .from(schema.contentAssets)
    .where(eq(schema.contentAssets.tenantId, tenantId));
}
