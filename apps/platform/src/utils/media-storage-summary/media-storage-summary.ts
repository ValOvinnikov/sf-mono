import { USAGE_LEVEL } from '@platform/constants/usage';
import type { TMediaStorage } from '@platform/server/content/media/media-library-shapes';
import { toUsageSummary } from '@platform/utils/usage-summary/usage-summary';

export const toMediaStorageSummary = ({
  usedBytes,
  allowanceBytes,
}: TMediaStorage) => {
  const summary = toUsageSummary({
    used: usedBytes,
    allowance: allowanceBytes,
  });

  return { summary, isFull: summary.level === USAGE_LEVEL.FULL };
};
