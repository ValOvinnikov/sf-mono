import { ADD_ROW_CLASSES } from '@platform/utils/add-row-classes/add-row-classes';
import { tv } from '@platform/utils/tv/tv';

export const pagesPanelFooterVariants = tv({
  slots: {
    root: ['flex flex-col gap-2.5 border-t border-platform-line-2 p-2.5'],
    addButton: ADD_ROW_CLASSES,
    publishRow: ['flex items-center justify-between gap-2'],
  },
});
