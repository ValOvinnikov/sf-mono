import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';

export const ADD_ROW_CLASSES = [
  'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-platform-control px-3',
  'border border-dashed border-platform-control-line bg-transparent',
  'text-platform-13-5 font-medium text-platform-text max-md:text-platform-15',
  'hover:bg-platform-hover-tint',
  focusRingClasses(FOCUS_RING_GROUND.SURFACE),
];
