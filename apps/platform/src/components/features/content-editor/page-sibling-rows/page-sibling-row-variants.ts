import { tv } from '@platform/utils/tv/tv';

export const pageSiblingRowVariants = tv({
  slots: {
    item: ['relative bg-platform-surface'],
    movingHere: [
      'rounded-full bg-platform-brand-weak px-2.5 py-0.5 text-platform-11-5 font-semibold text-platform-brand',
    ],
  },
  variants: {
    isPlaceholder: {
      true: {
        item: [
          'border border-dashed border-platform-control-line bg-transparent [&>*]:invisible',
        ],
      },
    },
    isHeld: {
      true: { item: ['shadow-platform-lg ring-1 ring-platform-selected-edge'] },
    },
    isMovingHere: {
      true: { item: ['bg-platform-selected-tint'] },
    },
  },
});
