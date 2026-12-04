import { tv } from '@platform/utils/tv/tv';

export const tableFooterVariants = tv({
  slots: {
    root: ['flex flex-col gap-2'],
    row: ['flex flex-wrap items-center justify-between gap-x-3 gap-y-1'],
    warning: ['text-platform-12 text-platform-warn'],
  },
});
