import { tv } from '@platform/utils/tv/tv';

export const guideTreeGroupVariants = tv({
  base: ['flex flex-col gap-1'],
  variants: {
    isNested: {
      true: ['ps-6'],
    },
    isCompact: {
      true: ['gap-0.5'],
    },
  },
  compoundVariants: [{ isNested: true, isCompact: true, class: ['pt-0.5'] }],
});
