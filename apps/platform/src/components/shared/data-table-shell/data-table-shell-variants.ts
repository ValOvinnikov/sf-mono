import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { insetFocusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const dataTableShellVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    card: ['@container/data-table overflow-hidden'],
    visuallyHidden: ['sr-only'],
    rows: ['transition-opacity motion-reduce:transition-none'],
    scrollRegion: [
      'overflow-x-auto',
      insetFocusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    table: ['group/table w-full border-collapse text-left'],
    thead: [],
    tbody: [],
    head: [
      'border-b border-platform-line-2 px-platform-cell-inset py-2.5',
      'text-left text-platform-11 leading-4 font-bold text-platform-muted uppercase tracking-platform-caps',
      '@3xl/data-table:group-data-has-widths/table:px-2 @3xl/data-table:group-data-has-widths/table:first:pl-platform-cell-inset @3xl/data-table:group-data-has-widths/table:last:pr-platform-cell-inset',
    ],
    sortButton: [
      'flex w-full cursor-pointer items-center gap-1 px-platform-cell-inset py-2.5 uppercase',
      insetFocusRingClasses(FOCUS_RING_GROUND.SURFACE),
      'hover:text-platform-text',
      '@3xl/data-table:group-data-has-widths/table:px-2 @3xl/data-table:group-data-has-widths/table:[th:first-child>&]:pl-platform-cell-inset @3xl/data-table:group-data-has-widths/table:[th:last-child>&]:pr-platform-cell-inset',
    ],
    sortIcon: [],
    toolbar: ['flex flex-wrap items-end gap-4'],
    row: [
      'border-b border-platform-line-2 last:border-b-0 hover:bg-platform-surface-2',
      '@max-3xl/data-table:group-data-stacked/table:flex @max-3xl/data-table:group-data-stacked/table:flex-wrap @max-3xl/data-table:group-data-stacked/table:items-center @max-3xl/data-table:group-data-stacked/table:gap-x-3 @max-3xl/data-table:group-data-stacked/table:gap-y-2 @max-3xl/data-table:group-data-stacked/table:p-platform-cell-inset',
    ],
    cell: [
      'px-platform-cell-inset py-3 align-middle text-platform-13-5 text-platform-text break-words',
      '@max-3xl/data-table:group-data-stacked/table:block @max-3xl/data-table:group-data-stacked/table:min-w-0 @max-3xl/data-table:group-data-stacked/table:p-0 @max-3xl/data-table:group-data-stacked/table:empty:hidden',
      '@3xl/data-table:group-data-has-widths/table:px-2 @3xl/data-table:group-data-has-widths/table:first:pl-platform-cell-inset @3xl/data-table:group-data-has-widths/table:last:pr-platform-cell-inset',
    ],
    groupRow: [
      'border-b border-platform-line-2 bg-platform-surface-2',
      '@max-3xl/data-table:group-data-stacked/table:block',
    ],
    groupCell: [
      'px-platform-cell-inset py-2 text-left font-bold uppercase tracking-platform-caps',
      '@max-3xl/data-table:group-data-stacked/table:block',
    ],
    stackedCellLabel: ['sr-only @3xl/data-table:hidden'],
    rowLink: [],
    empty: ['p-[50px] text-center text-platform-13-5 text-platform-muted'],
    note: [
      'border-t border-platform-line-2 px-platform-cell-inset py-4',
      'text-center text-platform-13-5 text-platform-muted',
    ],
    footer: [
      'flex flex-wrap items-center justify-between gap-2',
      '@max-3xl/data-table:flex-col @max-3xl/data-table:items-stretch',
      'border-t border-platform-line-2 px-platform-cell-inset py-3',
      'text-platform-13 text-platform-muted',
    ],
  },
  variants: {
    isLoading: {
      true: { rows: ['opacity-50'] },
    },
    isAscending: {
      true: { sortIcon: ['rotate-180'] },
    },
    isSortable: {
      true: {
        head: [
          'p-0',
          '@3xl/data-table:group-data-has-widths/table:px-0 @3xl/data-table:group-data-has-widths/table:first:pl-0 @3xl/data-table:group-data-has-widths/table:last:pr-0',
        ],
      },
    },
    isStacked: {
      true: {
        table: ['@max-3xl/data-table:block'],
        thead: ['@max-3xl/data-table:hidden'],
        tbody: ['@max-3xl/data-table:block'],
      },
    },
    hasWidths: {
      true: { table: ['@3xl/data-table:table-fixed'] },
    },
    hasPhoneTitle: {
      true: {
        row: [
          '@max-3xl/data-table:group-data-stacked/table:gap-y-1',
          "@max-3xl/data-table:group-data-stacked/table:after:order-2 @max-3xl/data-table:group-data-stacked/table:after:basis-full @max-3xl/data-table:group-data-stacked/table:after:content-['']",
        ],
      },
    },
    hasPhoneRole: {
      false: {
        cell: [
          '@max-3xl/data-table:group-data-stacked/table:order-3 @max-3xl/data-table:group-data-stacked/table:basis-full',
        ],
      },
    },
    hasPhoneRowLink: {
      true: {
        row: [
          '@max-3xl/data-table:group-data-stacked/table:relative',
          '@max-3xl/data-table:group-data-stacked/table:[&_button]:relative @max-3xl/data-table:group-data-stacked/table:[&_button]:z-1',
        ],
        rowLink: [
          '@max-3xl/data-table:group-data-stacked/table:absolute @max-3xl/data-table:group-data-stacked/table:inset-0 @max-3xl/data-table:group-data-stacked/table:h-auto @max-3xl/data-table:group-data-stacked/table:rounded-none',
          '@max-3xl/data-table:group-data-stacked/table:border-transparent @max-3xl/data-table:group-data-stacked/table:bg-transparent @max-3xl/data-table:group-data-stacked/table:text-transparent @max-3xl/data-table:group-data-stacked/table:shadow-none',
          '@max-3xl/data-table:group-data-stacked/table:opacity-0 @max-3xl/data-table:group-data-stacked/table:focus-visible:opacity-100',
        ],
      },
    },
    phoneRole: {
      TITLE: {
        cell: [
          '@max-3xl/data-table:group-data-stacked/table:order-1 @max-3xl/data-table:group-data-stacked/table:flex-1',
        ],
      },
      ACTION: {
        cell: [
          '@max-3xl/data-table:group-data-stacked/table:order-1 @max-3xl/data-table:group-data-stacked/table:shrink-0',
        ],
      },
      DETAIL: {
        cell: ['@max-3xl/data-table:group-data-stacked/table:order-3'],
      },
      HIDDEN: {
        cell: ['@max-3xl/data-table:group-data-stacked/table:hidden'],
      },
    },
  },
  compoundVariants: [
    {
      phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
      hasPhoneRowLink: true,
      class: {
        cell: [
          "@max-3xl/data-table:group-data-stacked/table:[&_a]:after:absolute @max-3xl/data-table:group-data-stacked/table:[&_a]:after:inset-0 @max-3xl/data-table:group-data-stacked/table:[&_a]:after:content-['']",
        ],
      },
    },
    {
      phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
      hasPhoneRowLink: false,
      class: {
        cell: [
          '@max-3xl/data-table:group-data-stacked/table:has-[:is(a,button)~:is(a,button)]:order-4 @max-3xl/data-table:group-data-stacked/table:has-[:is(a,button)~:is(a,button)]:basis-full',
        ],
      },
    },
  ],
});
