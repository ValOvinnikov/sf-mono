import { tv } from '@platform/utils/tv/tv';

export const contentTrashRowVariants = tv({
  slots: {
    firstLine: ['block'],
    phoneDeleter: ['wrap-anywhere'],
    secondLine: ['block text-platform-12 text-platform-muted'],
    keptFor: [],
  },
  variants: {
    isEndingSoon: {
      true: { keptFor: ['text-platform-warn'] },
      false: {},
    },
  },
});
