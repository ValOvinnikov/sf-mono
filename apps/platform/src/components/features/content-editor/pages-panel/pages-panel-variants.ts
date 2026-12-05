import { tv } from '@platform/utils/tv/tv';

export const pagesPanelVariants = tv({
  slots: {
    root: [
      'grid grid-cols-1 items-start gap-platform-split',
      'lg:grid-cols-[18.25rem_minmax(0,1fr)]',
    ],
    column: [
      'max-lg:hidden',
      'lg:sticky lg:top-[calc(var(--spacing-platform-topbar)+var(--spacing-platform-split))]',
    ],
    card: [
      'flex max-h-[calc(100dvh-var(--spacing-platform-topbar)-2*var(--spacing-platform-split))] flex-col',
    ],
    title: ['flex items-center gap-2'],
    hideButton: [
      'border-platform-selected-edge bg-platform-selected-tint hover:bg-platform-selected-tint',
    ],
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
