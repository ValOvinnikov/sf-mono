import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const addedPageItemVariants = tv({
  slots: {
    item: ['relative bg-platform-surface'],
    grip: [
      'inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-platform-control text-platform-faint max-md:hidden',
      'hover:bg-platform-hover-tint aria-pressed:bg-platform-selected-tint aria-pressed:text-platform-text',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    movingHere: [
      'rounded-full bg-platform-brand-weak px-2.5 py-0.5 text-platform-11-5 font-semibold text-platform-brand',
    ],
  },
  variants: {
    isPlaceholder: {
      true: {
        item: [
          'border border-dashed border-platform-control-line bg-transparent [&>*]:invisible',
        ],
      },
    },
    isHeld: {
      true: { item: ['shadow-platform-lg ring-1 ring-platform-selected-edge'] },
    },
    isMovingHere: {
      true: { item: ['bg-platform-selected-tint'] },
    },
  },
});
