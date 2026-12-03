import { tv } from '@platform/utils/tv/tv';

export const mediaDetailPanelVariants = tv({
  slots: {
    root: ['min-w-0'],
    title: ['block truncate'],
    body: ['flex flex-col gap-4'],
  },
});
