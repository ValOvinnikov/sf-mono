import { tv } from '@platform/utils/tv/tv';

export const mediaDetailPanelVariants = tv({
  slots: {
    root: ['min-w-0'],
    title: ['block truncate'],
    body: ['flex flex-col gap-4'],
    actions: ['grid grid-cols-2 gap-x-2 gap-y-1.5', '[&>p]:col-span-full'],
  },
});
