import { tv } from '@platform/utils/tv/tv';

export const subscribersListVariants = tv({
  slots: {
    email: ['font-medium wrap-anywhere'],
    unavailable: ['text-platform-muted'],
    date: ['text-platform-muted'],
    dateLabel: ['@3xl/data-table:hidden'],
  },
});
