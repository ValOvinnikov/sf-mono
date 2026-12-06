import { tv } from '@platform/utils/tv/tv';

export const pageTreeViewVariants = tv({
  base: ['overflow-hidden'],
  variants: {
    hasLanguages: {
      true: [
        '[--page-tree-columns:auto_minmax(0,1fr)_20%_15%_7rem_2.75rem]',
        '[--page-tree-updated-columns:auto_minmax(0,1fr)_20%_15%_7rem_7rem_2.75rem]',
      ],
      false: [
        '[--page-tree-columns:auto_minmax(0,1fr)_20%_7rem_2.75rem]',
        '[--page-tree-updated-columns:auto_minmax(0,1fr)_20%_7rem_7rem_2.75rem]',
      ],
    },
  },
});
