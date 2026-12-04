import { tv } from '@platform/utils/tv/tv';

export const guideSidebarVariants = tv({
  slots: {
    body: ['flex flex-col gap-4'],
    list: ['flex flex-col gap-1'],
  },
  variants: {
    isNested: {
      true: { list: ['ps-6'] },
    },
  },
});
