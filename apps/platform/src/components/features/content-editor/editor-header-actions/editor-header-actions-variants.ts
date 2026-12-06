import { tv } from '@platform/utils/tv/tv';

export const editorHeaderActionsVariants = tv({
  slots: {
    root: [
      'flex flex-wrap items-center justify-end gap-2 *:whitespace-nowrap',
      'max-md:w-full max-md:justify-start',
    ],
    status: ['flex items-center gap-2 max-md:w-full'],
    language: ['max-md:min-w-0 max-md:flex-1'],
    more: ['max-md:ml-auto'],
    desktopOnly: ['hidden md:contents'],
    twoColumnOnly: ['hidden lg:contents'],
  },
});
