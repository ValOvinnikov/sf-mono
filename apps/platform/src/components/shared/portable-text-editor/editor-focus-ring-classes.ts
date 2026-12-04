import {
  FOCUS_RING_TRIGGER,
  type TFocusRingGround,
} from '@platform/constants/focus-ring';
import { EDITABLE_SHELL_FOCUS_CLASSES } from '@platform/utils/field-surface-classes/field-surface-classes';
import { insetFocusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const editorFocusRingClasses = (
  insetGround: TMaybeUndefined<TFocusRingGround>,
): string =>
  insetGround
    ? insetFocusRingClasses(
        insetGround,
        FOCUS_RING_TRIGGER.EDITABLE_FOCUS_VISIBLE,
      )
    : EDITABLE_SHELL_FOCUS_CLASSES;
