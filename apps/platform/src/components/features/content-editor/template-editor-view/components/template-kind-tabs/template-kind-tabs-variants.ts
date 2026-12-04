import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const templateKindTabsVariants = tv({
  slots: {
    root: ['overflow-x-auto border-b border-platform-line'],
    list: ['flex min-w-max gap-5'],
    tab: [
      'flex h-platform-view-tab items-center border-b-2 border-transparent whitespace-nowrap',
      'text-platform-14 font-medium text-platform-muted hover:text-platform-text',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
  },
  variants: {
    isCurrent: {
      true: {
        tab: ['border-platform-selected-line font-semibold text-platform-text'],
      },
    },
  },
});
