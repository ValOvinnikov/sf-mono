import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { DISABLED_AFFORDANCE_CLASSES } from '@platform/utils/disabled-state-classes/disabled-state-classes';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import {
  RADIO_CARD_DOT_CLASSES,
  RADIO_CARD_NAME_CLASSES,
  SELECTED_CHOICE_CLASSES,
  SELECTED_MARK_FILL_CLASSES,
  UNSELECTED_CHOICE_CLASSES,
} from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const radioRowOptionVariants = tv({
  slots: {
    root: [
      'flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-platform bg-platform-surface px-3 py-2.5 text-left',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
      ...DISABLED_AFFORDANCE_CLASSES,
    ],
    dot: [RADIO_CARD_DOT_CLASSES, 'mt-px'],
    mark: ['size-2 rounded-full bg-current'],
    glyph: ['flex shrink-0'],
    text: ['flex min-w-0 flex-col gap-0.5'],
    label: [RADIO_CARD_NAME_CLASSES],
    detail: ['flex flex-wrap gap-x-3 text-platform-12-5 text-platform-muted'],
    lockReason: ['basis-full'],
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
          'border-platform-line not-data-[disabled]:not-aria-disabled:hover:bg-platform-hover-tint',
        ],
        dot: ['border-platform-control-line'],
      },
    },
    isLocked: {
      true: {
        root: ['cursor-not-allowed opacity-(--platform-locked-fade)'],
      },
      false: {},
    },
    isCompact: {
      true: {
        root: ['gap-2.5 rounded-platform-control p-3'],
        dot: ['mt-0.5 size-4'],
        mark: ['size-1.5'],
        label: ['text-platform-13'],
      },
      false: {},
    },
  },
  compoundVariants: [
    {
      isCompact: true,
      isSelected: true,
      class: { detail: ['text-platform-text'] },
    },
    {
      isCompact: true,
      isSelected: false,
      class: { root: ['border-platform-control-line'] },
    },
  ],
});
