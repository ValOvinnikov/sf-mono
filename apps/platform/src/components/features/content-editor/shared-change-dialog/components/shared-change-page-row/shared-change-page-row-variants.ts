import { tv } from '@platform/utils/tv/tv';

export const sharedChangePageRowVariants = tv({
  slots: {
    row: ['flex items-center justify-between gap-3 px-3 py-2 text-platform-13'],
    title: ['min-w-0 truncate'],
    kind: ['ms-auto shrink-0 text-platform-12 text-platform-muted'],
  },
});
