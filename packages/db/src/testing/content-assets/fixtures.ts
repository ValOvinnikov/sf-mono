import { LOCALE_ISO_CODES, MEDIA_SORT } from '@shinefold/config/constants';
import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import type { TContentAssetDetails } from '@shinefold/db/queries/content-assets/get-content-asset';
import type {
  TContentAssetsPageRequest,
  TMediaContentAssetWithUsage,
} from '@shinefold/db/queries/content-assets/list-content-assets-page';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import type { TContentAssetFile } from '@shinefold/db/queries/content-assets/replace-content-asset-file';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets/update-content-asset-focal-point';
import * as schema from '@shinefold/db/schema';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { eq } from 'drizzle-orm';
import { omit } from 'remeda';

const assetFaker = createMockFaker(83461);

export const MOCK_CONTENT_ASSET_ID = `${CONTENT_ASSET_ID_PREFIX}${assetFaker.string.alphanumeric(24)}`;
export const MOCK_DOCUMENT_ASSET_MEDIA_TYPE = 'application/pdf';
export const MOCK_EARLIER_CREATED_AT = assetFaker.date.past({
  refDate: MOCK_NOW,
});
export const MOCK_STARTER_IMAGE_URL = '/starter-images/placeholder-logo.svg';
export const MOCK_ALT_TEXT_SEARCH = 'lighthouse';
export const MOCK_ALT_TEXT = {
  [LOCALE_ISO_CODES.EN]: `A ${MOCK_ALT_TEXT_SEARCH}`,
};
export const MOCK_TRANSLATED_ALT_TEXT = {
  [LOCALE_ISO_CODES.NL]: 'Een vuurtoren',
};
export const MOCK_TRASHED_ASSET_STATE = { deletedAt: MOCK_DELETED_AT };
export const MOCK_STORAGE_LIMIT_BYTES = Number.MAX_SAFE_INTEGER;
export const MOCK_FOCAL_POINT: TFocalPoint = { x: 0.25, y: 0.75 };
export const MOCK_MEDIA_FIRST_PAGE: TContentAssetsPageRequest = {
  search: '',
  sort: MEDIA_SORT.NEWEST,
  page: 1,
  pageSize: 10,
};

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

export function buildTestContentAssetFile(
  overrides: Partial<TContentAssetFile> = {},
): TContentAssetFile {
  return omit(buildTestContentAssetUpload(overrides), ['createdBy']);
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

export function mockContentAssetRow(
  tenantId: string,
  overrides: Partial<TContentAssetDetails> = {},
): TContentAssetDetails {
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
    createdByName: undefined,
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

type TTestMediaContentAssetRow = TContentAssetDetails &
  Pick<TMediaContentAssetWithUsage, 'isUsed'>;

export function mockMediaContentAssetRow(
  tenantId: string,
  { isUsed = false, ...overrides }: Partial<TTestMediaContentAssetRow> = {},
): TTestMediaContentAssetRow {
  return { ...mockContentAssetRow(tenantId, overrides), isUsed };
}

export async function readTestContentAssets(db: TTestDb, tenantId: string) {
  return db
    .select()
    .from(schema.contentAssets)
    .where(eq(schema.contentAssets.tenantId, tenantId));
}
