import { tv } from '@platform/utils/tv/tv';

export const pageTreeColumnsVariants = tv({
  slots: {
    frame: ['@container'],
    root: [
      'hidden gap-x-3 border-b border-platform-line px-platform-cell-inset py-2.5',
      'text-platform-11 font-bold text-platform-muted uppercase tracking-platform-caps',
      'md:@xl:grid md:@xl:grid-cols-(--page-tree-columns)',
    ],
  },
});
