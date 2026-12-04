import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';

export const underlineTabClasses = [
  'h-platform-view-tab border-b-2 border-transparent',
  'text-platform-14 font-medium text-platform-muted hover:text-platform-text',
  'data-[active]:border-platform-selected-line data-[active]:font-semibold data-[active]:text-platform-text',
  'aria-[current=page]:border-platform-selected-line aria-[current=page]:font-semibold aria-[current=page]:text-platform-text',
  focusRingClasses(FOCUS_RING_GROUND.SURFACE),
];
