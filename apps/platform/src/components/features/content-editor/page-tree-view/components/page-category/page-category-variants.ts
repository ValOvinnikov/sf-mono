import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const pageCategoryVariants = tv({
  slots: {
    tab: [
      'flex min-h-11 min-w-0 cursor-pointer items-center gap-3.5 rounded-platform-control text-left',
      'border border-platform-line bg-platform-surface px-2 py-2 md:px-4 md:py-3.5',
      'not-data-[active]:hover:bg-platform-surface-2',
      'data-[active]:border-platform-selected-edge data-[active]:bg-platform-selected-tint',
      'data-[active]:inset-ring data-[active]:inset-ring-platform-selected-edge',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    body: ['flex min-w-0 flex-col gap-0.5'],
    title: [
      'flex min-w-0 flex-wrap items-baseline gap-x-2 text-platform-13 font-semibold text-platform-text md:text-platform-14',
    ],
    count: ['text-platform-12-5 font-medium text-platform-muted'],
    description: [
      'hidden truncate text-platform-12-5 text-platform-muted md:block',
    ],
  },
});
