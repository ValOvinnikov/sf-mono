import { tv } from '@platform/utils/tv/tv';

export const richTextInsertMenuVariants = tv({
  slots: {
    trigger: ['gap-1 font-medium'],
    label: [],
    item: ['py-2'],
  },
  variants: {
    isCompact: {
      true: { label: ['sr-only'] },
    },
  },
});
