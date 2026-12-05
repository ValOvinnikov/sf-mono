import { tv } from '@platform/utils/tv/tv';

export const tenantsTableRowVariants = tv({
  slots: {
    tname: ['flex min-w-0 items-center gap-2.5'],
    lines: ['min-w-0'],
    name: [
      'text-platform-text @max-3xl/data-table:truncate @max-3xl/data-table:font-medium',
    ],
    domain: [
      'text-platform-12 text-platform-muted @max-3xl/data-table:truncate',
    ],
    actions: ['flex items-center gap-2'],
    manage: [
      '@max-3xl/data-table:absolute @max-3xl/data-table:inset-0 @max-3xl/data-table:h-auto @max-3xl/data-table:rounded-none',
      '@max-3xl/data-table:border-transparent @max-3xl/data-table:bg-transparent @max-3xl/data-table:text-transparent @max-3xl/data-table:shadow-none',
      '@max-3xl/data-table:opacity-0 @max-3xl/data-table:focus-visible:opacity-100',
    ],
  },
});
