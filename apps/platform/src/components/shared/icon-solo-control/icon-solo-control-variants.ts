import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SOLO_LOOK } from '@platform/constants/icon';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { ICON_SOLO_SIZE_CLASSES } from '@platform/utils/icon-solo-size-classes/icon-solo-size-classes';
import { tv } from '@platform/utils/tv/tv';

export const iconSoloControlVariants = tv({
  base: [
    ICON_SOLO_SIZE_CLASSES,
    'inline-flex flex-none cursor-pointer items-center justify-center',
    'rounded-platform-5 border border-platform-control-line bg-platform-theme-track text-platform-text',
    'hover:bg-platform-hover-tint',
    'data-[pressed]:border-platform-selected-edge data-[pressed]:bg-platform-selected-tint data-[pressed]:text-platform-text',
    'data-[pressed]:hover:bg-platform-selected-tint',
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-platform-faint data-[disabled]:hover:bg-platform-theme-track',
    focusRingClasses(FOCUS_RING_GROUND.SURFACE),
  ],
  variants: {
    look: {
      [ICON_SOLO_LOOK.TILE]: [],
      [ICON_SOLO_LOOK.BAR]:
        'md:size-platform-control-compact lg:size-platform-control-compact',
      [ICON_SOLO_LOOK.PLAIN]: [
        'border-transparent bg-transparent hover:bg-transparent hover:text-platform-text',
        'data-[pressed]:border-transparent data-[pressed]:bg-transparent data-[pressed]:hover:bg-transparent',
      ],
      [ICON_SOLO_LOOK.COMPACT]: [
        'relative size-6 rounded-full border-0 bg-transparent md:size-6 lg:size-6 pointer-coarse:size-6',
        "after:absolute after:-inset-2.5 after:content-['']",
        focusRingClasses(FOCUS_RING_GROUND.PILL_NEUTRAL),
      ],
      [ICON_SOLO_LOOK.PLAIN_IN_STACKED_ROW]: [
        '@max-3xl/data-table:border-transparent @max-3xl/data-table:bg-transparent @max-3xl/data-table:hover:bg-transparent @max-3xl/data-table:hover:text-platform-text',
        '@max-3xl/data-table:data-[pressed]:border-transparent @max-3xl/data-table:data-[pressed]:bg-transparent @max-3xl/data-table:data-[pressed]:hover:bg-transparent',
      ],
    },
  },
  defaultVariants: { look: ICON_SOLO_LOOK.TILE },
});
