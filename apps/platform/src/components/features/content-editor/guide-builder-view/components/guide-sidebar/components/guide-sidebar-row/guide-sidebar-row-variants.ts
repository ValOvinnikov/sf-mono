import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { SELECTED_ROW_CLASSES } from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const guideSidebarRowVariants = tv({
  slots: {
    root: [
      'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-platform-control px-3 py-2 text-start md:min-h-9',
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
      [GUIDE_ROW_KIND.PAGE]: { root: ['ps-7'] },
    },
    isChosen: {
      true: { root: SELECTED_ROW_CLASSES },
    },
  },
});
