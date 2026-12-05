import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { SELECTED_ROW_CLASSES } from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const guideTreeRowVariants = tv({
  slots: {
    root: [
      'flex min-h-11 w-full min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-platform-control px-3 py-2 text-start md:min-h-9',
      'text-platform-13-5 text-platform-text',
      'hover:bg-platform-hover-tint',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    title: ['min-w-0 flex-1 [overflow-wrap:anywhere]'],
  },
  variants: {
    kind: {
      [GUIDE_ROW_KIND.GUIDE]: {
        root: ['font-semibold text-platform-text-strong'],
      },
      [GUIDE_ROW_KIND.CHAPTER]: { root: ['font-semibold'] },
      [GUIDE_ROW_KIND.PAGE]: {},
    },
    isChosen: {
      true: { root: SELECTED_ROW_CLASSES },
    },
    isCompact: {
      true: {
        root: ['gap-1.5 py-0 ps-0 pe-2 text-platform-13/[1.5] md:min-h-8.5'],
      },
    },
  },
  compoundVariants: [
    {
      kind: GUIDE_ROW_KIND.GUIDE,
      isCompact: true,
      class: { root: ['ps-8.5 md:min-h-9'] },
    },
    {
      kind: GUIDE_ROW_KIND.CHAPTER,
      isCompact: true,
      class: { root: ['md:min-h-9'] },
    },
  ],
});
