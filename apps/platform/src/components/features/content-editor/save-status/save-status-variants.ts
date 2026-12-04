import { tv } from '@platform/utils/tv/tv';

export const saveStatusVariants = tv({
  slots: {
    root: ['inline-flex items-center gap-2'],
    stack: ['inline-grid'],
    sizer: ['invisible col-start-1 row-start-1'],
    sizerText: ['before:content-[attr(data-text)]'],
    live: ['col-start-1 row-start-1'],
    message: [],
  },
  variants: {
    isFailed: {
      true: { message: ['text-platform-bad'] },
    },
  },
});
