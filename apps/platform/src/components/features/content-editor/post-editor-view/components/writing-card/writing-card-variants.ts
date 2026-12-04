import { tv } from '@platform/utils/tv/tv';

export const writingCardVariants = tv({
  slots: {
    root: ['lg:h-full lg:shrink-0'],
    body: [
      'flex flex-col gap-4 lg:min-h-0',
      'lg:*:last:flex lg:*:last:min-h-0 lg:*:last:flex-1 lg:*:last:flex-col lg:*:last:*:min-h-0 lg:*:last:*:flex-1',
    ],
  },
});
