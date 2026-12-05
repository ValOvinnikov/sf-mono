import { tv } from '@platform/utils/tv/tv';

export const contentTrashRowVariants = tv({
  slots: {
    deleter: ['block'],
    phoneDeleter: ['inline-block max-w-40 truncate align-bottom'],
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
