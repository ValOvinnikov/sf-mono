import { tv } from '@platform/utils/tv/tv';

export const aiFieldControlVariants = tv({
  base: [],
  variants: {
    isSuggested: {
      true: ['bg-platform-brand-weak'],
    },
    isWriting: {
      true: ['border-platform-control-line bg-platform-bg text-platform-muted'],
    },
  },
});
