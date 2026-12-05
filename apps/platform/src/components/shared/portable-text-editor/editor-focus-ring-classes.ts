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
  FOCUS_RING_TRIGGER.OWN_EDITABLE_FORCED_COLORS,
);

// Two halves of one ring meeting at the sticky toolbar's bottom edge, so the stuck toolbar carries the top half with it; `>` keeps a nested editor (an Aside's text) from drawing the outer top half.
export const SPLIT_FOCUS_RING_TOP_CLASSES =
  'group-has-[>[contenteditable]:focus-visible]/editor:shadow-platform-focus-ring group-has-[>[contenteditable]:focus-visible]/editor:[clip-path:inset(-100vmax_-100vmax_0_-100vmax)] group-has-[>[contenteditable]:focus-visible]/editor:top-[calc(var(--platform-sticky-editor-top)+var(--platform-focus-ring-width))] in-viewport-pinned:group-has-[>[contenteditable]:focus-visible]/editor:top-[calc(var(--platform-focus-ring-width)-var(--platform-scroll-column-inset))]';

export const SPLIT_FOCUS_RING_BOTTOM_CLASSES =
  'focus-visible:shadow-platform-focus-ring focus-visible:[clip-path:inset(0_-100vmax_-100vmax_-100vmax)]';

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
