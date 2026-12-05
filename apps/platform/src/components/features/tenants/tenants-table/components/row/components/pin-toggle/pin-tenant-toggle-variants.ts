import { tv } from '@platform/utils/tv/tv';

export const pinTenantToggleVariants = tv({
  base: [
    'text-platform-muted',
    '[&[data-pressed]>svg]:fill-current',
    '@max-3xl/data-table:border-transparent @max-3xl/data-table:bg-transparent @max-3xl/data-table:hover:bg-transparent @max-3xl/data-table:hover:text-platform-text',
    '@max-3xl/data-table:data-[pressed]:border-transparent @max-3xl/data-table:data-[pressed]:bg-transparent @max-3xl/data-table:data-[pressed]:hover:bg-transparent',
  ],
});
