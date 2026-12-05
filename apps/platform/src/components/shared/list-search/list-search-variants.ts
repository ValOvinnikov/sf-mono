import { tv } from '@platform/utils/tv/tv';

export const listSearchVariants = tv({
  slots: {
    root: ['min-w-0 flex-1 basis-56'],
    control: ['relative'],
    icon: [
      'pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-platform-muted',
    ],
    input: ['pe-11 [&::-webkit-search-cancel-button]:appearance-none'],
    clearButton: ['absolute end-1 top-1/2 -translate-y-1/2 px-[7px]'],
  },
  variants: {
    isCompact: {
      true: { input: ['ps-8'] },
    },
  },
});
