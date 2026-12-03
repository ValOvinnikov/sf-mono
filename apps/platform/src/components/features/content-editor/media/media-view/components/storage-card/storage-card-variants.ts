import { USAGE_LEVEL } from '@platform/constants/usage';
import { tv } from '@platform/utils/tv/tv';

export const storageCardVariants = tv({
  slots: {
    note: [],
  },
  variants: {
    level: {
      [USAGE_LEVEL.UNDER]: {},
      [USAGE_LEVEL.NEAR]: { note: ['text-platform-warn'] },
      [USAGE_LEVEL.FULL]: { note: ['text-platform-bad'] },
    },
  },
});
