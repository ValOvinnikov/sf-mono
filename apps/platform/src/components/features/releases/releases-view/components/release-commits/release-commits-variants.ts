import { tv } from '@platform/utils/tv/tv';

export const releaseCommitsVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    sha: ['font-mono text-platform-12-5'],
  },
});
