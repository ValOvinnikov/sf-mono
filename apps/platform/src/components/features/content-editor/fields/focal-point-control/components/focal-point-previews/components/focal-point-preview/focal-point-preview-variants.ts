import { FOCAL_POINT_PREVIEW } from '@platform/constants/focal-point';
import { tv } from '@platform/utils/tv/tv';

export const focalPointPreviewVariants = tv({
  slots: {
    root: ['flex min-w-0 flex-col gap-1'],
    box: [
      'relative block overflow-hidden rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    image: ['object-cover'],
  },
  variants: {
    kind: {
      [FOCAL_POINT_PREVIEW.WIDE]: { box: ['aspect-video'] },
      [FOCAL_POINT_PREVIEW.SQUARE]: { box: ['aspect-square'] },
      [FOCAL_POINT_PREVIEW.TALL]: { box: ['aspect-[4/5]'] },
    },
  },
});
