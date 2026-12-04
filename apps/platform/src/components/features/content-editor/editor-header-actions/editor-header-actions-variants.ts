import { tv } from '@platform/utils/tv/tv';

export const editorHeaderActionsVariants = tv({
  slots: {
    root: [
      'flex items-center justify-end gap-2 whitespace-nowrap',
      'max-md:w-full max-md:flex-wrap max-md:justify-start',
    ],
    status: ['flex items-center gap-2 max-md:mr-auto'],
    language: ['max-md:order-last max-md:w-full'],
    desktopOnly: ['hidden md:contents'],
  },
});
