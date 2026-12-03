import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import {
  SELECTED_CHOICE_CLASSES,
  UNSELECTED_CHOICE_CLASSES,
} from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const mediaImageTileVariants = tv({
  slots: {
    root: [
      'flex min-w-0 flex-col gap-1.5 p-1.5',
      'rounded-platform-control border-platform-line bg-platform-surface',
      'hover:bg-platform-hover-tint',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    frame: [
      'relative aspect-square w-full overflow-hidden rounded-platform-5 bg-platform-surface-2',
    ],
    image: ['object-cover'],
    name: ['block truncate text-platform-muted text-platform-12'],
  },
  variants: {
    isSelected: {
      true: { root: SELECTED_CHOICE_CLASSES },
      false: { root: UNSELECTED_CHOICE_CLASSES },
    },
  },
});
