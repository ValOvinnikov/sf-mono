import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const listAddVariants = tv({
  slots: {
    root: ['flex flex-col gap-1.5'],
    row: [
      'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-platform-control px-3',
      'border border-dashed border-platform-control-line bg-transparent',
      'text-platform-13-5 font-medium text-platform-text max-md:text-platform-15',
      'hover:bg-platform-hover-tint',
      'aria-disabled:cursor-not-allowed aria-disabled:border-platform-control-line-locked aria-disabled:text-platform-muted aria-disabled:hover:bg-transparent',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    link: ['self-start'],
  },
});
