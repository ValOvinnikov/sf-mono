import { tv } from '@platform/utils/tv/tv';

export const aiPublishDialogVariants = tv({
  slots: {
    list: ['flex flex-col gap-1.5'],
    row: [
      'flex items-center justify-between gap-3 rounded-platform-control border border-platform-line px-3 py-2',
      'text-platform-13 text-platform-text',
    ],
  },
});
