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
      true: { root: ['lg:max-w-3xl'] },
    },
  },
});
