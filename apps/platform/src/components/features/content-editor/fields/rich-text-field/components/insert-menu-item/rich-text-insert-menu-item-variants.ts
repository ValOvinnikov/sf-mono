import { tv } from '@platform/utils/tv/tv';

export const richTextInsertMenuItemVariants = tv({
  slots: {
    tile: [
      'flex size-7 shrink-0 items-center justify-center',
      'rounded-platform-control bg-platform-pill-neutral text-platform-text',
    ],
    label: ['flex min-w-0 flex-col'],
  },
});
