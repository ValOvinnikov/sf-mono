import { tv } from '@platform/utils/tv/tv';

export const codeFormVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    row: ['grid gap-4 md:grid-cols-2'],
    code: [
      '[&_textarea]:overflow-x-auto [&_textarea]:bg-platform-surface-2 [&_textarea]:font-platform-mono [&_textarea]:text-platform-12-5 [&_textarea]:whitespace-pre',
    ],
  },
});
