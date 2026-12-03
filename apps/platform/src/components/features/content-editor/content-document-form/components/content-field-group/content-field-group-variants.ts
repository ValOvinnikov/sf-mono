import { tv } from '@platform/utils/tv/tv';

export const contentFieldGroupVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    header: ['flex flex-col gap-[5px]'],
    error: ['text-platform-11-5 text-platform-bad'],
    warning: ['text-platform-11-5 text-platform-warn'],
    fields: ['flex flex-col gap-4'],
  },
  variants: {
    isList: {
      false: { fields: ['border-l-2 border-platform-line pl-4'] },
    },
  },
});
