import { VIEW_SPLIT_LAYOUT } from '@platform/constants/view-tabs';
import { SPLIT_STICKY_CLASSES } from '@platform/utils/split-sticky-classes/split-sticky-classes';
import { tv } from '@platform/utils/tv/tv';

export const viewSplitVariants = tv({
  slots: {
    root: ['grid grid-cols-1 items-start gap-platform-split', 'lg:grid-cols-2'],
    editPane: ['flex min-w-0 flex-col gap-4'],
    previewPane: ['flex min-w-0 flex-col gap-4'],
  },
  variants: {
    view: {
      edit: { previewPane: ['max-lg:hidden'] },
      preview: { editPane: ['max-lg:hidden'] },
    },
    isEditLoading: {
      true: { editPane: ['opacity-50'] },
    },
    isPreviewSticky: {
      true: {
        previewPane: [SPLIT_STICKY_CLASSES],
      },
    },
    layout: {
      [VIEW_SPLIT_LAYOUT.EVEN]: {},
      // 550px is the edit column's reading width: the even split's half at 1440 with the sidebar open.
      [VIEW_SPLIT_LAYOUT.WIDE]: {
        root: [
          'lg:grid-cols-[minmax(0,min(550px,calc((100%_-_var(--spacing-platform-split))/2)))_minmax(0,1fr)]',
        ],
      },
      [VIEW_SPLIT_LAYOUT.PREVIEW_HIDDEN]: {
        root: ['lg:grid-cols-1'],
        previewPane: ['lg:hidden'],
      },
    },
  },
});
