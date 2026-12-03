import { tv } from '@platform/utils/tv/tv';

export const richTextLinkAnnotationVariants = tv({
  base: ['underline underline-offset-2'],
  variants: {
    isBroken: {
      true: ['decoration-platform-bad decoration-dotted'],
      false: ['decoration-platform-muted'],
    },
  },
  defaultVariants: {
    isBroken: false,
  },
});
