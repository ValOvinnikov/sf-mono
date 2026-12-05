import { tv } from '@platform/utils/tv/tv';

export const contentEditorViewVariants = tv({
  slots: {
    root: [],
  },
  variants: {
    hasPreviewPane: {
      false: { root: ['max-w-3xl'] },
    },
    isPreviewHidden: {
      true: {
        root: [
          'lg:max-w-3xl',
          'lg:has-[[data-pages-panel-open]]:max-w-[calc(48rem+18.25rem+var(--spacing-platform-split))]',
        ],
      },
    },
  },
});
