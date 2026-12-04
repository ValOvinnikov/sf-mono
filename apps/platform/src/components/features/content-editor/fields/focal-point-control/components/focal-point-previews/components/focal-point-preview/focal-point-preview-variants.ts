import { FOCAL_POINT_PREVIEW } from '@platform/constants/focal-point';
import { tv } from '@platform/utils/tv/tv';

export const focalPointPreviewVariants = tv({
  slots: {
    root: ['flex min-w-0 flex-col items-center gap-1.5'],
    box: [
      'relative block h-13.5 max-w-full overflow-hidden rounded-platform-control border border-platform-line bg-platform-surface-2',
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
