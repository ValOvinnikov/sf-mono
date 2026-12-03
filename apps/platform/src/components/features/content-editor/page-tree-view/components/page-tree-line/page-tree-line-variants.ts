import { tv } from '@platform/utils/tv/tv';

export const pageTreeLineVariants = tv({
  slots: {
    frame: ['@container'],
    root: [
      'grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-platform-cell-inset py-platform-row-y',
      'max-md:min-h-platform-row',
      'md:@xl:grid-cols-(--page-tree-columns)',
    ],
    page: [
      'contents',
      'md:@xl:flex md:@xl:min-w-0 md:@xl:items-center md:@xl:gap-3',
    ],
    leading: [
      'col-start-1 row-start-1 flex shrink-0 items-center gap-1',
      'ms-[calc(var(--page-tree-depth)*var(--spacing)*8)]',
    ],
    heading: [
      'col-start-2 row-start-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1',
    ],
    meta: [
      'col-span-2 col-start-2 row-start-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1',
      'md:@xl:contents',
    ],
    place: [
      'contents',
      'md:@xl:flex md:@xl:min-w-0 md:@xl:flex-col md:@xl:gap-0.5',
    ],
    address: ['font-platform-mono [overflow-wrap:anywhere]'],
    locked: ['inline-flex items-center gap-1'],
    languages: [
      'text-platform-12-5 text-platform-muted max-md:empty:hidden @max-xl:empty:hidden',
    ],
    status: ['flex items-center'],
    actions: [
      'col-start-3 row-start-1 flex shrink-0 items-center justify-end gap-2',
      'md:@xl:col-start-5',
    ],
    columnName: ['sr-only'],
  },
});
