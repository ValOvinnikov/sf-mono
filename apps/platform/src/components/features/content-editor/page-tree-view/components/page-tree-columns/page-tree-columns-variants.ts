import { tv } from '@platform/utils/tv/tv';

export const pageTreeColumnsVariants = tv({
  slots: {
    frame: ['@container'],
    root: [
      'hidden gap-x-3 border-b border-platform-line px-platform-cell-inset py-2.5',
      'text-platform-11 font-bold text-platform-muted uppercase tracking-platform-caps',
      '@page-tree-columns:grid @page-tree-columns:grid-cols-(--page-tree-columns)',
      '@page-tree-updated:grid-cols-(--page-tree-updated-columns)',
    ],
    page: ['col-span-2'],
    updated: ['@max-page-tree-updated:hidden'],
  },
});
