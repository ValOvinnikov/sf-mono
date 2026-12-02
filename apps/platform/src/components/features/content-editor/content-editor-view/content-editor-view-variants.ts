import { tv } from '@platform/utils/tv/tv';

export const contentEditorViewVariants = tv({
  slots: {
    root: ['max-w-3xl'],
    desktopOnly: ['hidden md:contents'],
  },
});
