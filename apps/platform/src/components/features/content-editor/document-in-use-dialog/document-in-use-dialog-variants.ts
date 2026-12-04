import { tv } from '@platform/utils/tv/tv';

export const documentInUseDialogVariants = tv({
  slots: {
    list: [
      'flex flex-col divide-y divide-platform-line-2 rounded-platform-control border border-platform-line',
    ],
    item: ['px-3 py-2 text-platform-13'],
  },
});
