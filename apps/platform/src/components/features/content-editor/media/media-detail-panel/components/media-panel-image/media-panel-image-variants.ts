import { tv } from '@platform/utils/tv/tv';

export const mediaPanelImageVariants = tv({
  slots: {
    frame: [
      'relative block overflow-hidden rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    image: ['block h-auto w-full'],
  },
  variants: {
    hasDimensions: {
      false: { frame: ['aspect-square'], image: ['object-contain'] },
    },
  },
});
