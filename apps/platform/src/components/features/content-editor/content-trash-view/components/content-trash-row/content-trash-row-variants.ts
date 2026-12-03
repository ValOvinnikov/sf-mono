import { tv } from '@platform/utils/tv/tv';

export const contentTrashRowVariants = tv({
  slots: {
    keptFor: [],
  },
  variants: {
    isEndingSoon: {
      true: { keptFor: ['text-platform-warn'] },
      false: {},
    },
  },
});
