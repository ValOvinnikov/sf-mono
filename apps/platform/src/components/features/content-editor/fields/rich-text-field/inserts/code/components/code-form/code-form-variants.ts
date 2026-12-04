import { tv } from '@platform/utils/tv/tv';

export const codeFormVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    row: ['grid gap-4 md:grid-cols-2'],
    code: [
      'overflow-x-auto bg-platform-surface-2 font-platform-mono text-platform-12-5 whitespace-pre',
    ],
  },
});
