import { tv } from '@platform/utils/tv/tv';

export const publishActionVariants = tv({
  slots: {
    root: ['flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1'],
    button: ['max-md:shrink-0'],
    reason: ['min-w-0 leading-4'],
  },
  variants: {
    hasReason: {
      false: { button: ['max-md:flex-1'] },
    },
  },
});
