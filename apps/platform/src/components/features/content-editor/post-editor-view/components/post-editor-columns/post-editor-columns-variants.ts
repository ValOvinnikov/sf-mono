import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const postEditorColumnsVariants = tv({
  slots: {
    layout: [
      'flex flex-col gap-6',
      'lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[minmax(0,1fr)]',
    ],
    writingColumn: [
      'flex min-w-0 flex-col gap-6 *:shrink-0',
      'lg:-m-(--platform-scroll-column-inset) lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:p-(--platform-scroll-column-inset)',
    ],
    sidePanel: [
      'flex min-w-0 flex-col gap-4 *:shrink-0',
      'lg:relative lg:-m-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:rounded-platform lg:p-1',
      focusRingClasses(FOCUS_RING_GROUND.BG),
    ],
  },
  variants: {
    isActive: {
      false: {
        writingColumn: ['max-lg:hidden'],
        sidePanel: ['max-lg:hidden'],
      },
    },
  },
});
