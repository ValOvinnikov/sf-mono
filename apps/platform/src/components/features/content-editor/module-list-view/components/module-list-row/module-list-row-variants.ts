import { tv } from '@platform/utils/tv/tv';

export const moduleListRowVariants = tv({
  slots: {
    name: ['inline-flex flex-wrap items-center gap-2'],
    kind: ['inline-flex flex-wrap items-center gap-2'],
    muted: ['text-platform-muted'],
  },
});
