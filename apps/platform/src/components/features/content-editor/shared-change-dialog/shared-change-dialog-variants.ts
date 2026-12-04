import { tv } from '@platform/utils/tv/tv';

export const sharedChangeDialogVariants = tv({
  slots: {
    changes: ['flex flex-col gap-4'],
    change: ['flex flex-col gap-2'],
    list: [
      'flex flex-col divide-y divide-platform-line-2 rounded-platform-control border border-platform-line',
    ],
  },
});
