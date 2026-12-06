import { SPLIT_STICKY_CLASSES } from '@platform/utils/split-sticky-classes/split-sticky-classes';
import { tv } from '@platform/utils/tv/tv';

export const pagesPanelVariants = tv({
  slots: {
    root: [
      'grid grid-cols-1 items-start gap-platform-split',
      'lg:grid-cols-[var(--spacing-platform-pages-panel)_minmax(0,1fr)]',
    ],
    column: ['max-lg:hidden', SPLIT_STICKY_CLASSES],
    card: [
      'flex max-h-[calc(100dvh-var(--spacing-platform-topbar)-2*var(--spacing-platform-split))] flex-col',
    ],
    title: ['flex items-center gap-2'],
    main: ['flex min-w-0 flex-col gap-4'],
    shownRow: ['flex items-center gap-2.5 lg:hidden'],
  },
  variants: {
    isHidden: {
      true: {
        root: ['lg:grid-cols-1'],
        shownRow: ['lg:flex'],
      },
    },
  },
});
