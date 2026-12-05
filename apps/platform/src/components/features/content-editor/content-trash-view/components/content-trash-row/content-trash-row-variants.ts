import { tv } from '@platform/utils/tv/tv';

export const contentTrashRowVariants = tv({
  slots: {
    deleter: ['block'],
    phoneDeleter: ['wrap-anywhere'],
    deletedAt: ['block text-platform-12 text-platform-muted'],
    size: ['block text-platform-12 text-platform-muted'],
    keptFor: [],
  },
  variants: {
    isEndingSoon: {
      true: { keptFor: ['text-platform-warn'] },
      false: {},
    },
  },
});
