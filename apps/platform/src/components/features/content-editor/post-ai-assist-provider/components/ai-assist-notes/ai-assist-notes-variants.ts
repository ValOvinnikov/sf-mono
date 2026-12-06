import { tv } from '@platform/utils/tv/tv';

export const aiAssistNotesVariants = tv({
  slots: {
    status: ['sr-only'],
    failed: ['text-platform-11-5 text-platform-bad'],
    usedUp: ['text-platform-12 leading-platform-1-45 text-platform-muted'],
  },
});
