import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import {
  SELECTED_CHOICE_CLASSES,
  SELECTED_MARK_FILL_CLASSES,
  UNSELECTED_CHOICE_CLASSES,
} from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const authorOptionVariants = tv({
  slots: {
    root: [
      'flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-platform bg-platform-surface px-3 py-2.5 text-left',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    dot: [
      'mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full border-platform-strong',
    ],
    mark: ['size-2 rounded-full bg-current'],
    text: ['flex min-w-0 flex-col gap-0.5'],
    label: ['text-platform-14 font-semibold text-platform-text'],
    detail: ['text-platform-12-5 text-platform-muted'],
  },
  variants: {
    isSelected: {
      true: {
        root: SELECTED_CHOICE_CLASSES,
        dot: [SELECTED_MARK_FILL_CLASSES],
      },
      false: {
        root: [
          ...UNSELECTED_CHOICE_CLASSES,
          'border-platform-line hover:bg-platform-hover-tint',
        ],
        dot: ['border-platform-control-line'],
      },
    },
  },
});
