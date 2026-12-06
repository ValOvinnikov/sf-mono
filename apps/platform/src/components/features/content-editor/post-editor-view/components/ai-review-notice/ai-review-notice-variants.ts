import { tv } from '@platform/utils/tv/tv';

export const aiReviewNoticeVariants = tv({
  slots: {
    root: [
      'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-platform-control bg-platform-brand-weak px-3 py-2.5',
      'text-platform-13 text-platform-text',
    ],
    lead: ['font-semibold'],
    action: ['ml-auto'],
    announcement: ['sr-only'],
  },
});
