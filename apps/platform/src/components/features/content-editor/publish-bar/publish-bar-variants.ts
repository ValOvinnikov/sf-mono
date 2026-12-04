import { CONTENT_COLUMN_PHONE_GUTTER_BLEED_CLASSES } from '@platform/utils/content-column-classes/content-column-classes';
import { tv } from '@platform/utils/tv/tv';

export const publishBarVariants = tv({
  slots: {
    root: [
      'sticky bottom-0 z-20 flex flex-col gap-2',
      CONTENT_COLUMN_PHONE_GUTTER_BLEED_CLASSES,
      'border-t border-platform-line bg-platform-surface shadow-platform-unsaved',
      'px-4 pt-3 pb-safe-4',
      'md:hidden',
    ],
    reason: ['text-center leading-4'],
    actions: ['grid auto-cols-fr grid-flow-col gap-2'],
  },
});
