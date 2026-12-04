import { tv } from '@platform/utils/tv/tv';

export const richTextLinkAnnotationVariants = tv({
  slots: {
    root: ['underline underline-offset-2'],
    description: ['sr-only'],
  },
  variants: {
    isBroken: {
      true: { root: ['decoration-platform-bad decoration-dotted'] },
      false: { root: ['decoration-platform-muted'] },
    },
  },
  defaultVariants: {
    isBroken: false,
  },
});
