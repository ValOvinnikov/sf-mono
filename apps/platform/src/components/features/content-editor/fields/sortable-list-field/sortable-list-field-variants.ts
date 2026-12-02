import { tv } from '@platform/utils/tv/tv';

export const sortableListFieldVariants = tv({
  slots: {
    root: ['flex flex-col gap-2'],
    list: ['flex flex-col gap-2'],
  },
  variants: {
    isNested: {
      true: { root: ['ml-1 border-l-2 border-platform-line pl-3'] },
    },
  },
});
