import type {
  TMediaStorage,
  TMediaUploadLimits,
} from '@platform/server/content/media/media-library-shapes';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { BYTES_PER_MB } from '@shinefold/config/constants';

export const MOCK_STORAGE_NOTE_ID = 'storage-note';
export const MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES = 500 * BYTES_PER_MB;
export const MOCK_MEDIA_STORAGE_NEAR_BYTES = 412 * BYTES_PER_MB;
export const MOCK_MEDIA_STORAGE_USED_BYTES = 120 * BYTES_PER_MB;
export const MOCK_TRASHED_IMAGE_BYTES = 9 * BYTES_PER_MB;

export const mockMediaStorage = (
  overrides: Partial<TMediaStorage> = {},
): TMediaStorage => ({
  usedBytes: MOCK_MEDIA_STORAGE_USED_BYTES,
  allowanceBytes: MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  ...overrides,
});

const MOCK_MEDIA_UPLOAD_LIMIT_BYTES = 10 * BYTES_PER_MB;

export const mockMediaUploadLimits = (
  overrides: Partial<TMediaUploadLimits> = {},
): TMediaUploadLimits => ({
  tenantId: MOCK_TENANT_ID,
  uploadLimitBytes: MOCK_MEDIA_UPLOAD_LIMIT_BYTES,
  remainingBytes: MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  ...overrides,
});
