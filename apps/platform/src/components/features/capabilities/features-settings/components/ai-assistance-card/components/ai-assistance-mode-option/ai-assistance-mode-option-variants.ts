import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { DISABLED_AFFORDANCE_CLASSES } from '@platform/utils/disabled-state-classes/disabled-state-classes';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import {
  SELECTED_CHOICE_CLASSES,
  SELECTED_MARK_FILL_CLASSES,
  UNSELECTED_CHOICE_CLASSES,
} from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const aiAssistanceModeOptionVariants = tv({
  slots: {
    root: [
      'flex w-full min-w-0 cursor-pointer items-start gap-2.5 rounded-platform-control bg-platform-surface p-3 text-left',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
      ...DISABLED_AFFORDANCE_CLASSES,
    ],
    dot: [
      'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
    ],
    mark: ['size-1.5 rounded-full bg-current'],
    text: ['flex min-w-0 flex-col gap-0.5'],
    label: ['text-platform-13 font-semibold text-platform-text'],
    description: ['text-platform-12-5'],
  },
  variants: {
    isSelected: {
      true: {
        root: SELECTED_CHOICE_CLASSES,
        dot: [SELECTED_MARK_FILL_CLASSES],
        description: ['text-platform-text'],
      },
      false: {
        root: [
          ...UNSELECTED_CHOICE_CLASSES,
          'border-platform-control-line not-data-[disabled]:hover:bg-platform-hover-tint',
        ],
        dot: ['border-platform-control-line'],
        description: ['text-platform-muted'],
      },
    },
  },
});
