import { ADD_ROW_CLASSES } from '@platform/utils/add-row-classes/add-row-classes';
import { tv } from '@platform/utils/tv/tv';

export const listAddVariants = tv({
  slots: {
    root: ['flex flex-col gap-1.5'],
    row: [
      ADD_ROW_CLASSES,
      'aria-disabled:cursor-not-allowed aria-disabled:border-platform-control-line-locked aria-disabled:text-platform-muted aria-disabled:hover:bg-transparent',
    ],
    link: ['self-start'],
  },
});
