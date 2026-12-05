import { tv } from '@platform/utils/tv/tv';

export const referenceCandidateOptionVariants = tv({
  slots: {
    root: ['flex min-w-0 items-center gap-2.5'],
    text: ['flex min-w-0 flex-col gap-0.5'],
    title: ['truncate text-platform-13-5 text-platform-text'],
    meta: ['truncate text-platform-12 text-platform-muted'],
  },
});
