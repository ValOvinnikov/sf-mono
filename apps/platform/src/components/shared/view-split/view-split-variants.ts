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
      true: { editPane: ['pointer-events-none opacity-50'] },
    },
    isPreviewSticky: {
      true: {
        previewPane: [
          'lg:sticky lg:top-[calc(var(--spacing-platform-topbar)+var(--spacing-platform-split))]',
        ],
      },
    },
  },
});
