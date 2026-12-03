import { tv } from '@platform/utils/tv/tv';

export const pageTreeListVariants = tv({
  base: ['flex flex-col divide-y divide-platform-line'],
  variants: {
    isNested: {
      true: ['border-t border-platform-line md:pl-8'],
    },
  },
});
