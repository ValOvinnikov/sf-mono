import { tv } from '@platform/utils/tv/tv';

export const contentTrashRowVariants = tv({
  slots: {
    deleter: ['block'],
    deletedAt: ['block text-platform-12 text-platform-muted'],
    keptFor: [],
  },
  variants: {
    isEndingSoon: {
      true: { keptFor: ['text-platform-warn'] },
      false: {},
    },
  },
});
