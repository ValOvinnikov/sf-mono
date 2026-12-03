import { tv } from '@platform/utils/tv/tv';

export const mediaGridToolbarVariants = tv({
  slots: {
    root: ['flex flex-wrap items-end gap-3'],
    search: ['min-w-0 flex-1 basis-60'],
    sort: ['w-full md:w-52'],
    spinner: ['mb-2.5'],
  },
});
