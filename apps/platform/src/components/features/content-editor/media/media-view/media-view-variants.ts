import { tv } from '@platform/utils/tv/tv';

export const mediaViewVariants = tv({
  slots: {
    columns: ['grid grid-cols-1 items-start gap-6'],
    gridColumn: ['min-w-0'],
    panelColumn: [
      'flex min-w-0 flex-col gap-3',
      'lg:sticky lg:top-platform-topbar lg:self-start',
    ],
    backLink: ['self-start lg:hidden'],
  },
  variants: {
    hasPanel: {
      true: {
        columns: [
          'lg:grid-cols-[minmax(0,1fr)_minmax(320px,var(--media-panel-width))]',
        ],
        gridColumn: ['hidden lg:block'],
      },
    },
  },
});
