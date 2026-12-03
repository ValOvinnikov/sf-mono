import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const pageTreeToggleVariants = tv({
  slots: {
    button: [
      'inline-flex size-8 shrink-0 items-center justify-center rounded-platform-control text-platform-muted',
      'hover:bg-platform-hover-tint max-md:size-11',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    spacer: ['inline-block size-8 shrink-0 max-md:hidden'],
  },
});
