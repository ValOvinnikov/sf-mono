import { faker } from '@faker-js/faker';
import { MOCK_IMAGE_FOCAL_POINT } from '@shinefold/service/testing/shared/image';
import { mockStoreAssetRow } from '@shinefold/service/testing/store/fixtures';

import { toStoreImageAsset } from './to-store-image-asset';

faker.seed(8354);

const MOCK_CREATED_AT_ISO = '2026-03-04T05:06:07.000Z';
const MOCK_UPDATED_AT_ISO = '2026-04-05T06:07:08.000Z';
const MOCK_WIDTH = 1200;
const MOCK_HEIGHT = 800;

describe(toStoreImageAsset, () => {
  it('presents an asset row as a Sanity image asset document', () => {
    const row = mockStoreAssetRow({
      width: MOCK_WIDTH,
      height: MOCK_HEIGHT,
      createdAt: new Date(MOCK_CREATED_AT_ISO),
      updatedAt: new Date(MOCK_UPDATED_AT_ISO),
    });

    expect(toStoreImageAsset(row)).toEqual({
      _id: row.id,
      _type: 'sanity.imageAsset',
      _createdAt: MOCK_CREATED_AT_ISO,
      _updatedAt: MOCK_UPDATED_AT_ISO,
      url: row.url,
      mimeType: row.mediaType,
      size: row.sizeBytes,
      originalFilename: row.originalFilename,
      metadata: {
        lqip: row.blurPlaceholder,
        dimensions: {
          width: MOCK_WIDTH,
          height: MOCK_HEIGHT,
          aspectRatio: 1.5,
        },
      },
    });
  });

  it('leaves out the dimensions of an asset stored without them', () => {
    const row = mockStoreAssetRow({ width: null, height: null });

    const { metadata } = toStoreImageAsset(row);

    expect(metadata).toEqual({ lqip: row.blurPlaceholder });
  });

  it("carries the row's focal point in the asset's metadata", () => {
    const row = mockStoreAssetRow({ focalPoint: MOCK_IMAGE_FOCAL_POINT });

    expect(toStoreImageAsset(row).metadata).toMatchObject({
      focalPoint: MOCK_IMAGE_FOCAL_POINT,
    });
  });
});
