import { tv } from '@platform/utils/tv/tv';

export const pagesPanelGroupVariants = tv({
  base: ['flex flex-col gap-0.5'],
  variants: {
    isNested: {
      true: ['ps-6 pt-0.5'],
    },
  },
});
