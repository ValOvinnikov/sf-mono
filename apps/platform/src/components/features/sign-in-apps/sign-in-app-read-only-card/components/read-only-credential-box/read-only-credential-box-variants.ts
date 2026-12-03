import { tv } from '@platform/utils/tv/tv';

export const readOnlyCredentialBoxVariants = tv({
  variants: {
    isMono: {
      true: ['h-auto font-mono text-platform-12 leading-platform-18'],
    },
  },
});
