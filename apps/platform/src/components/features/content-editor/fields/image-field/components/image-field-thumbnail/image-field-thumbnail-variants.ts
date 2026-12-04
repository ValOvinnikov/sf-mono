import { tv } from '@platform/utils/tv/tv';

export const imageFieldThumbnailVariants = tv({
  slots: {
    frame: [
      'relative flex aspect-[3/2] w-18 shrink-0 items-center justify-center overflow-hidden rounded-platform-control',
    ],
    image: ['object-cover'],
    placeholder: ['text-platform-faint'],
  },
  variants: {
    hasImage: {
      true: { frame: ['border border-platform-line bg-platform-surface-2'] },
      false: { frame: ['bg-platform-line-2'] },
    },
  },
});
