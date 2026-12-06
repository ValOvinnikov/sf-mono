import { tv } from '@platform/utils/tv/tv';

export const pageTreeLineVariants = tv({
  slots: {
    frame: ['@container'],
    root: [
      'grid min-h-11 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 px-platform-cell-inset py-platform-row-y',
      'max-md:min-h-platform-row',
      '@page-tree-columns:grid-cols-(--page-tree-columns) @page-tree-columns:items-center',
      '@page-tree-updated:grid-cols-(--page-tree-updated-columns)',
    ],
    leading: [
      'col-start-1 row-start-1 flex min-h-11 shrink-0 items-center gap-1',
      'ms-[calc(var(--page-tree-depth)*var(--spacing)*8)]',
      '@page-tree-columns:min-h-0',
    ],
    body: [
      'col-start-2 row-start-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1',
      '@page-tree-columns:contents',
    ],
    heading: [
      'flex min-h-11 min-w-24 flex-1 items-center gap-x-2',
      '@page-tree-columns:col-start-2 @page-tree-columns:row-start-1 @page-tree-columns:min-h-0 @page-tree-columns:min-w-0',
    ],
    titleCell: ['flex min-w-0 flex-col'],
    title: ['min-w-0 truncate'],
    detail: ['shrink-0 whitespace-nowrap'],
    meta: [
      'order-last flex min-w-0 basis-full flex-wrap items-center gap-x-2.5 gap-y-1',
      '@page-tree-columns:contents',
    ],
    place: [
      'contents',
      '@page-tree-columns:col-start-3 @page-tree-columns:row-start-1 @page-tree-columns:flex @page-tree-columns:min-w-0 @page-tree-columns:flex-col @page-tree-columns:gap-0.5',
    ],
    address: ['block min-w-0 truncate font-platform-mono'],
    locked: ['inline-flex items-center gap-1'],
    languages: [
      'text-platform-12-5 text-platform-muted @max-page-tree-columns:empty:hidden',
      '@page-tree-columns:col-start-4 @page-tree-columns:row-start-1',
    ],
    status: [
      'flex items-center',
      '@page-tree-columns:col-start-5 @page-tree-columns:row-start-1',
    ],
    updated: [
      'text-platform-12-5 text-platform-muted whitespace-nowrap @max-page-tree-updated:hidden',
      '@page-tree-columns:col-start-6 @page-tree-columns:row-start-1',
    ],
    actions: [
      'ms-auto flex shrink-0 items-center justify-end gap-2',
      '@page-tree-columns:col-start-6 @page-tree-columns:row-start-1',
      '@page-tree-updated:col-start-7',
    ],
    columnName: ['sr-only'],
  },
  variants: {
    hasLanguages: {
      false: {
        status: ['@page-tree-columns:col-start-4'],
        updated: ['@page-tree-columns:col-start-5'],
        actions: [
          '@page-tree-columns:col-start-5',
          '@page-tree-updated:col-start-6',
        ],
      },
    },
  },
});
