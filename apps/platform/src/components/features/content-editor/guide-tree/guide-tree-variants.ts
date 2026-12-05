import { tv } from '@platform/utils/tv/tv';

export const guideTreeVariants = tv({
  slots: {
    list: ['flex flex-col gap-1'],
  },
  variants: {
    isCompact: {
      true: { list: ['gap-0.5'] },
    },
  },
});
