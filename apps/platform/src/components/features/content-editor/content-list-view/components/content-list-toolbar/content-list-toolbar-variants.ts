import { tv } from '@platform/utils/tv/tv';

export const contentListToolbarVariants = tv({
  slots: {
    filter: ['max-w-full min-w-0'],
    select: ['min-w-0 shrink grow-0 basis-55'],
    search: ['ml-auto flex min-w-0 max-w-80 flex-1 basis-56'],
  },
});
