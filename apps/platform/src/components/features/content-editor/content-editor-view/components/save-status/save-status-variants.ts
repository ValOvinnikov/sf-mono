import { tv } from '@platform/utils/tv/tv';

export const saveStatusVariants = tv({
  slots: {
    root: ['inline-flex items-center gap-2'],
    message: [],
  },
  variants: {
    isFailed: {
      true: { message: ['text-platform-bad'] },
    },
  },
});
