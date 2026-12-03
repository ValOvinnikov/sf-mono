import { tv } from '@platform/utils/tv/tv';

export const pageEditorViewVariants = tv({
  slots: {
    root: ['grid grid-cols-1 items-start gap-6', 'lg:grid-cols-2'],
    editPane: ['min-w-0'],
    previewPane: [
      'min-w-0',
      'lg:sticky lg:top-[calc(var(--spacing-platform-topbar)+--spacing(6))]',
    ],
  },
  variants: {
    view: {
      edit: { previewPane: ['max-lg:hidden'] },
      preview: { editPane: ['max-lg:hidden'] },
    },
  },
});
