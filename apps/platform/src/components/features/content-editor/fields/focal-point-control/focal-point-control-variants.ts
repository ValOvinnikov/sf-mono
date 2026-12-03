import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const focalPointControlVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    frame: [
      'relative mx-auto block touch-none select-none',
      '[--focal-image-max-height:--spacing(64)] w-[min(100%,calc(var(--focal-image-max-height)*var(--focal-image-ratio)))]',
      'rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    image: ['rounded-platform-control'],
    point: [
      'absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full md:size-6',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    marker: [
      'block size-6 shrink-0 rounded-full border-3 border-platform-surface bg-platform-highlight',
      'outline outline-platform-text shadow-platform',
    ],
  },
  variants: {
    hasDimensions: {
      true: { image: ['object-cover'] },
      false: { image: ['object-contain'] },
    },
    isReadOnly: {
      false: { frame: ['cursor-crosshair'] },
    },
  },
});
