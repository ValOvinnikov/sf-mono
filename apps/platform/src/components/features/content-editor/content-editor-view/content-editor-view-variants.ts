import { tv } from '@platform/utils/tv/tv';

export const contentEditorViewVariants = tv({
  slots: {
    root: [],
    tabletOnly: ['hidden md:contents lg:hidden'],
  },
  variants: {
    hasPreviewPane: {
      false: { root: ['max-w-3xl'] },
    },
  },
});
