import { tv } from '@platform/utils/tv/tv';

export const pageTreeToolbarVariants = tv({
  slots: {
    find: ['flex min-w-0 flex-[1_1_14rem]'],
    status: ['max-w-full min-w-0'],
    sort: ['min-w-0 shrink grow-0 basis-55'],
  },
});
