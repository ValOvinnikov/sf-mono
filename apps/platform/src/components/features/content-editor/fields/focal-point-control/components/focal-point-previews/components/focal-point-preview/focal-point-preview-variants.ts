import { tv } from '@platform/utils/tv/tv';

export const focalPointPreviewVariants = tv({
  slots: {
    root: ['flex min-w-0 flex-col items-center gap-1.5'],
    box: [
      'relative block max-w-full overflow-hidden rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    image: ['object-cover'],
  },
});
