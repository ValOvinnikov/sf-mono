import { tv } from '@platform/utils/tv/tv';

export const aiFieldFooterVariants = tv({
  base: ['flex flex-wrap items-center gap-2'],
  variants: {
    isPhoneOnly: {
      true: ['md:hidden'],
    },
  },
});
