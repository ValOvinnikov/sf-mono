import type { TMediaLibrary } from '@platform/server/content/media/load-media-library';
import {
  mockMediaLibrary,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import {
  MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  MOCK_MEDIA_STORAGE_NEAR_BYTES,
  mockMediaStorage,
} from '@platform/testing/media/storage';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { BYTES_PER_MB } from '@shinefold/config/constants';

const MOCK_MEDIA_BOARD_FILENAMES = [
  'plan-comparison.png',
  'team-offsite.jpg',
  'cover-typeface.jpg',
  'logo-wall-acme.svg',
  'mara-portrait.jpg',
  'office-window.jpg',
] as const;

export const MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES = 5 * BYTES_PER_MB;

export const MOCK_MEDIA_BOARD_TILES = MOCK_MEDIA_BOARD_FILENAMES.map(
  (filename) => mockMediaTile({ filename }),
);

export const mockMediaBoardLibrary = (
  overrides: Partial<TMediaLibrary> = {},
): TMediaLibrary =>
  mockMediaLibrary({
    tiles: MOCK_MEDIA_BOARD_TILES,
    total: MOCK_MEDIA_BOARD_TILES.length,
    storage: mockMediaStorage({ usedBytes: MOCK_MEDIA_STORAGE_NEAR_BYTES }),
    uploadLimits: {
      tenantId: MOCK_TENANT_ID,
      uploadLimitBytes: MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES,
      remainingBytes: MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
    },
    ...overrides,
  });

export const MEDIA_BOARD_PARITY_NAME = {
  PAGE_TITLE: 'page-title',
  UPLOAD: 'upload',
  STORAGE_METER: 'storage-meter',
  DROP_TILE: 'drop-tile',
  DROP_TILE_ICON: 'drop-tile-icon',
  DROP_TILE_TITLE: 'drop-tile-title',
  DROP_TILE_LIMIT: 'drop-tile-limit',
  IMAGE_TILE: 'image-tile',
  IMAGE_NAME: 'image-name',
  SELECTED_TILE: 'selected-tile',
  FOCAL_POINT: 'focal-point',
  CROP_PREVIEWS: 'crop-previews',
} as const;

export const MEDIA_BOARD_GRID_ANCHOR = 'image-grid';

export const MEDIA_BOARD_OUT_OF_DATE = [
  MEDIA_BOARD_PARITY_NAME.UPLOAD,
  MEDIA_BOARD_PARITY_NAME.SELECTED_TILE,
  MEDIA_BOARD_PARITY_NAME.STORAGE_METER,
  MEDIA_BOARD_PARITY_NAME.FOCAL_POINT,
  MEDIA_BOARD_PARITY_NAME.CROP_PREVIEWS,
  'tile width',
  'search and sort bar',
  'phone header',
  'phone image grid',
];
