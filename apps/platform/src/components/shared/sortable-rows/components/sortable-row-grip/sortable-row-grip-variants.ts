import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const sortableRowGripVariants = tv({
  base: [
    'inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-platform-control text-platform-faint max-md:hidden',
    'hover:bg-platform-hover-tint aria-pressed:bg-platform-selected-tint aria-pressed:text-platform-text',
    focusRingClasses(FOCUS_RING_GROUND.SURFACE),
  ],
});
