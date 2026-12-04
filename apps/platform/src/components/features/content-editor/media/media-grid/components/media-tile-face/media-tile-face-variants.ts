import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import {
  SELECTED_CHOICE_CLASSES,
  UNSELECTED_CHOICE_CLASSES,
} from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const mediaTileVariants = tv({
  base: [
    'flex h-full w-full min-w-0 flex-col gap-1.5 p-1.5 text-left',
    'rounded-platform-control border-platform-line bg-platform-surface',
    'text-platform-12 leading-platform-18 text-platform-text',
    'hover:bg-platform-hover-tint',
    focusRingClasses(FOCUS_RING_GROUND.SURFACE),
  ],
  variants: {
    isSelected: {
      true: SELECTED_CHOICE_CLASSES,
      false: UNSELECTED_CHOICE_CLASSES,
    },
  },
});

export const mediaTileFaceVariants = tv({
  slots: {
    frame: [
      'relative h-22 w-full shrink-0 overflow-hidden rounded-platform-5 bg-platform-surface-2',
    ],
    image: ['object-cover'],
    name: ['block truncate'],
  },
});
