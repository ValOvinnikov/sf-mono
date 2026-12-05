import {
  FOCUS_RING_GROUND,
  FOCUS_RING_TRIGGER,
  type TFocusRingGround,
} from '@platform/constants/focus-ring';
import { EDITABLE_SHELL_FOCUS_CLASSES } from '@platform/utils/field-surface-classes/field-surface-classes';
import {
  focusRingGroundClasses,
  insetFocusRingClasses,
} from '@platform/utils/focus-ring-classes/focus-ring-classes';
import type { TMaybeUndefined } from '@shinefold/config/types';

// `>` keeps an editor nested in the body (an Aside's text) from drawing the outer editor's top half.
const SPLIT_SHELL_FOCUS_CLASSES = `${focusRingGroundClasses(FOCUS_RING_GROUND.SURFACE)} forced-colors:has-[>[contenteditable]:focus-visible]:outline-2 forced-colors:has-[>[contenteditable]:focus-visible]:outline-offset-2 forced-colors:has-[>[contenteditable]:focus-visible]:outline-[Highlight]`;

// Two halves of one ring meeting at the sticky toolbar's bottom edge, so the stuck toolbar carries the top half with it.
export const SPLIT_FOCUS_RING_TOP_CLASSES =
  'group-has-[>[contenteditable]:focus-visible]/editor:shadow-platform-focus-ring group-has-[>[contenteditable]:focus-visible]/editor:[clip-path:inset(-100vmax_-100vmax_0_-100vmax)] group-has-[>[contenteditable]:focus-visible]/editor:top-[calc(var(--platform-sticky-editor-top)+var(--platform-focus-ring-width))] in-viewport-pinned:group-has-[>[contenteditable]:focus-visible]/editor:top-(--platform-focus-ring-width)';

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
