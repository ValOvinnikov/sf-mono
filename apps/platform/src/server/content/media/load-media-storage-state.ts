import 'server-only';

import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import type { TMediaStorage, TMediaUploadLimits } from './media-library-shapes';
import { resolveMediaUploadAllowance } from './resolve-media-upload-allowance';

export type TMediaStorageState = {
  storage: TMediaStorage;
  uploadLimits: TMaybeUndefined<TMediaUploadLimits>;
};

export const loadMediaStorageState = async ({
  id,
  isArchived,
  entitlements,
}: TPlatformTenant): Promise<TMediaStorageState> => {
  if (isArchived) {
    const usedBytes =
      await queries.contentAssets.sumContentAssetStorageBytes(id);

    return {
      storage: { usedBytes, allowanceBytes: entitlements.mediaStorageBytes },
      uploadLimits: undefined,
    };
  }

  const {
    tenantId,
    uploadLimitBytes,
    storageLimitBytes,
    usedBytes,
    remainingBytes,
  } = await resolveMediaUploadAllowance(id);

  return {
    storage: { usedBytes, allowanceBytes: storageLimitBytes },
    uploadLimits: { tenantId, uploadLimitBytes, remainingBytes },
  };
};
