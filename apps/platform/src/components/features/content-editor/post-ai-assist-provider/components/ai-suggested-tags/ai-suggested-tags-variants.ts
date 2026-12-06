import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const aiSuggestedTagsVariants = tv({
  slots: {
    row: ['flex flex-wrap items-center gap-2'],
    lead: ['text-platform-12 text-platform-muted'],
    chip: [
      'inline-flex min-h-7 cursor-pointer items-center gap-[5px] max-md:min-h-11',
      'rounded-full border border-dashed border-platform-control-line bg-platform-surface px-2.5 py-0.5',
      'text-platform-12-5 font-medium text-platform-text',
      'hover:bg-platform-hover-tint',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    noneFit: ['text-platform-12 text-platform-muted'],
  },
});
