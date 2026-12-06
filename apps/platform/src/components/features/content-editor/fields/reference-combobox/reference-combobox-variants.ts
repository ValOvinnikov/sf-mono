import { FIELD_TINT } from '@platform/constants/field-tint';
import {
  FOCUS_RING_GROUND,
  FOCUS_RING_TRIGGER,
} from '@platform/constants/focus-ring';
import { DISABLED_READONLY_SURFACE_CLASSES } from '@platform/utils/disabled-state-classes/disabled-state-classes';
import {
  FIELD_INPUT_LINE_HEIGHT_CLASSES,
  FIELD_SURFACE_CLASSES,
  FIELD_TINT_CLASSES,
} from '@platform/utils/field-surface-classes/field-surface-classes';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const referenceComboboxVariants = tv({
  slots: {
    group: [
      FIELD_SURFACE_CLASSES,
      'flex w-full items-center gap-1 py-0 pr-1',
      focusRingClasses(
        FOCUS_RING_GROUND.SURFACE,
        FOCUS_RING_TRIGGER.INNER_FOCUS_VISIBLE,
      ),
      'has-[[data-invalid]]:border-platform-bad-line',
    ],
    entry: ['flex min-w-0 flex-1 items-center gap-2'],
    input: [
      'min-w-0 flex-1 bg-transparent py-[9px] outline-hidden',
      FIELD_INPUT_LINE_HEIGHT_CLASSES,
    ],
    kind: ['min-w-0 max-w-1/2 truncate text-platform-12 text-platform-muted'],
    trigger: [
      'flex size-8 shrink-0 items-center justify-center text-platform-muted',
    ],
  },
  variants: {
    isInert: {
      true: {
        group: [DISABLED_READONLY_SURFACE_CLASSES, 'text-platform-muted'],
      },
      false: {},
    },
    hasChips: {
      true: {
        group: ['items-start gap-1.5 py-[5px] pl-1.5'],
        entry: ['flex-wrap gap-1.5'],
        input: ['min-w-20 basis-[100px] p-1'],
      },
      false: {},
    },
    tint: {
      [FIELD_TINT.SUGGESTED]: {
        group: [FIELD_TINT_CLASSES[FIELD_TINT.SUGGESTED]],
      },
      [FIELD_TINT.WRITING]: { group: [FIELD_TINT_CLASSES[FIELD_TINT.WRITING]] },
    },
  },
  defaultVariants: { isInert: false, hasChips: false },
});
