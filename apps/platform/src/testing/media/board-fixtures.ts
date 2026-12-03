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

export const MOCK_MEDIA_BOARD_FILENAMES = [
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
