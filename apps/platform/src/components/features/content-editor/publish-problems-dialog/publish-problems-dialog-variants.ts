import { tv } from '@platform/utils/tv/tv';

export const publishProblemsDialogVariants = tv({
  slots: {
    list: ['flex flex-col gap-2'],
    item: [
      'flex flex-col items-start gap-1 rounded-platform-control bg-platform-bad-weak px-3 py-2',
    ],
    message: ['text-platform-13 text-platform-bad'],
  },
});
