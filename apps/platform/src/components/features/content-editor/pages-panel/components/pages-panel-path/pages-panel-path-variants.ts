import { tv } from '@platform/utils/tv/tv';

export const pagesPanelPathVariants = tv({
  slots: {
    list: [
      'flex min-w-0 flex-wrap items-center gap-x-1.5 text-platform-12 text-platform-muted',
    ],
    step: [
      "[&:not(:first-child)]:before:me-1.5 [&:not(:first-child)]:before:content-['·']",
    ],
  },
});
