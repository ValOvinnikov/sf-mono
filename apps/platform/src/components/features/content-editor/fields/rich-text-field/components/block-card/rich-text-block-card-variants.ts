import { tv } from '@platform/utils/tv/tv';

export const richTextBlockCardVariants = tv({
  slots: {
    card: [
      'my-2 flex flex-col gap-2 px-3 py-2',
      'rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    head: ['flex flex-wrap items-center gap-x-3 gap-y-1'],
    heading: ['flex min-w-0 flex-col gap-0.5'],
    kind: ['text-platform-12-5 font-semibold text-platform-text'],
    note: ['text-platform-12 text-platform-muted'],
    message: ['text-platform-12-5 text-platform-bad'],
    form: ['flex flex-col gap-3 border-t border-platform-line pt-3'],
  },
  variants: {
    isSelected: {
      true: { card: ['ring-2 ring-platform-selected-edge'] },
    },
    hasProblem: {
      true: { card: ['border-platform-bad-line bg-platform-bad-weak'] },
    },
  },
});
