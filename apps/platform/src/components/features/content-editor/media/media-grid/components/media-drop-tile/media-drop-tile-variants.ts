import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { SELECTED_CHOICE_CLASSES } from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const mediaDropTileVariants = tv({
  slots: {
    root: [
      'flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1.5 p-3',
      'rounded-platform-control border border-dashed border-platform-control-line',
      'bg-transparent text-center text-platform-text hover:bg-platform-hover-tint',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    title: ['font-semibold text-platform-text text-platform-12-5'],
  },
  variants: {
    isDragging: {
      true: { root: SELECTED_CHOICE_CLASSES },
    },
  },
});
