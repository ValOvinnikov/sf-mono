import type { TMediaStorage } from '@platform/server/content/media/media-library-shapes';
import { BYTES_PER_MB } from '@shinefold/config/constants';

export const MOCK_STORAGE_NOTE_ID = 'storage-note';
export const MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES = 500 * BYTES_PER_MB;
export const MOCK_MEDIA_STORAGE_NEAR_BYTES = 412 * BYTES_PER_MB;
export const MOCK_MEDIA_STORAGE_USED_BYTES = 120 * BYTES_PER_MB;

export const mockMediaStorage = (
  overrides: Partial<TMediaStorage> = {},
): TMediaStorage => ({
  usedBytes: MOCK_MEDIA_STORAGE_USED_BYTES,
  allowanceBytes: MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  ...overrides,
});
