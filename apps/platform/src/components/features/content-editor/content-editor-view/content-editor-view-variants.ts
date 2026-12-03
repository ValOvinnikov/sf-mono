import { tv } from '@platform/utils/tv/tv';

export const contentEditorViewVariants = tv({
  slots: {
    root: [],
    desktopOnly: ['hidden md:contents'],
    tabletOnly: ['hidden md:contents lg:hidden'],
  },
  variants: {
    hasPreview: {
      false: { root: ['max-w-3xl'] },
    },
  },
});
