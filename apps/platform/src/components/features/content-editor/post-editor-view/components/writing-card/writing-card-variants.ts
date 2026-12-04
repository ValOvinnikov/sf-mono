import { tv } from '@platform/utils/tv/tv';

export const writingCardVariants = tv({
  slots: {
    root: ['lg:flex-1'],
    body: [
      'flex flex-col gap-4',
      'lg:*:last:flex lg:*:last:flex-1 lg:*:last:flex-col lg:*:last:*:flex-1',
    ],
  },
});
