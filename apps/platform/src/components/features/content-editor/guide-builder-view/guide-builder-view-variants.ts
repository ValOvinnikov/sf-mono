import { tv } from '@platform/utils/tv/tv';

export const guideBuilderViewVariants = tv({
  slots: {
    address: ['font-platform-mono'],
    columns: [
      'grid grid-cols-1 items-start gap-platform-split',
      'md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
    ],
    stack: ['flex min-w-0 flex-col gap-platform-split'],
  },
});
