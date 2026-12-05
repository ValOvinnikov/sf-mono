import {
  FOCUS_RING_GROUND,
  FOCUS_RING_TRIGGER,
  type TFocusRingGround,
} from '@platform/constants/focus-ring';
import { EDITABLE_SHELL_FOCUS_CLASSES } from '@platform/utils/field-surface-classes/field-surface-classes';
import {
  focusRingClasses,
  insetFocusRingClasses,
} from '@platform/utils/focus-ring-classes/focus-ring-classes';
import type { TMaybeUndefined } from '@shinefold/config/types';

const SPLIT_SHELL_FOCUS_CLASSES = focusRingClasses(
  FOCUS_RING_GROUND.SURFACE,
  FOCUS_RING_TRIGGER.EDITABLE_FORCED_COLORS,
);

export const editorFocusRingClasses = (
  insetGround: TMaybeUndefined<TFocusRingGround>,
  hasSplitRing: boolean,
): string => {
  if (hasSplitRing) return SPLIT_SHELL_FOCUS_CLASSES;
  return insetGround
    ? insetFocusRingClasses(
        insetGround,
        FOCUS_RING_TRIGGER.EDITABLE_FOCUS_VISIBLE,
      )
    : EDITABLE_SHELL_FOCUS_CLASSES;
};
