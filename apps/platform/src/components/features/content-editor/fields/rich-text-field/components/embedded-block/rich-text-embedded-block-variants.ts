import { tv } from '@platform/utils/tv/tv';

export const richTextEmbeddedBlockVariants = tv({
  slots: {
    card: [
      'my-2 flex flex-col gap-0.5 px-3 py-2',
      'rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    kind: ['text-platform-12-5 font-semibold text-platform-text'],
    note: ['text-platform-12 text-platform-muted'],
  },
  variants: {
    isSelected: {
      true: { card: ['ring-2 ring-platform-selected-edge'] },
    },
  },
});
