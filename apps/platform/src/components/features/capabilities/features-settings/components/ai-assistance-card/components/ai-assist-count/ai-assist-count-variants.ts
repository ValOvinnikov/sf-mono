import { tv } from '@platform/utils/tv/tv';

export const aiAssistCountVariants = tv({
  slots: {
    root: ['flex flex-col gap-1.5'],
    top: ['flex flex-wrap items-center gap-2'],
    label: ['text-platform-13 font-semibold text-platform-text'],
    remaining: ['ml-auto'],
  },
});
