import { tv } from '@platform/utils/tv/tv';

export const contentListRowVariants = tv({
  slots: {
    title: ['inline-flex flex-wrap items-center gap-2'],
    status: ['inline-flex flex-wrap items-center gap-2'],
    muted: ['text-platform-muted'],
  },
});
