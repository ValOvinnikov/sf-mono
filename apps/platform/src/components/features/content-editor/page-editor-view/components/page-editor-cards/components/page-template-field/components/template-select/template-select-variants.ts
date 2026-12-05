import { tv } from '@platform/utils/tv/tv';

export const templateSelectVariants = tv({
  slots: {
    value: ['flex min-w-0 flex-1 items-center gap-2'],
    name: ['min-w-0 truncate'],
    meta: ['ml-auto shrink-0 text-platform-12 text-platform-muted'],
  },
});
