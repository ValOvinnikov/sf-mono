import { tv } from '@platform/utils/tv/tv';

export const imageFieldVariants = tv({
  slots: {
    body: ['flex flex-wrap items-start gap-3'],
    details: ['flex min-w-0 flex-1 basis-40 flex-col gap-2'],
    facts: ['flex min-w-0 flex-col'],
    filename: ['truncate text-platform-13 text-platform-text'],
  },
});
