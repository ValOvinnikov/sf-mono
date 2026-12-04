import { tv } from '@platform/utils/tv/tv';

export const tableCellTextVariants = tv({
  base: [],
  variants: {
    isStrong: { true: ['font-semibold'] },
    isEmphasis: { true: ['italic'] },
    isLink: {
      true: ['underline decoration-platform-muted underline-offset-2'],
    },
  },
});
