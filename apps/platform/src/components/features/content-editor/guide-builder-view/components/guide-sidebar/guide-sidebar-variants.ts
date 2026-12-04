import { tv } from '@platform/utils/tv/tv';

export const guideSidebarVariants = tv({
  slots: {
    list: ['flex flex-col gap-1'],
  },
  variants: {
    isNested: {
      true: { list: ['ps-6'] },
    },
  },
});
