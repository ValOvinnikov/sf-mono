import { tv } from '@platform/utils/tv/tv';

export const imageFieldVariants = tv({
  slots: {
    body: ['flex flex-wrap gap-3'],
    details: ['flex min-w-0 flex-1 basis-40 flex-col gap-2'],
    facts: ['flex min-w-0 flex-col'],
    filename: ['truncate text-platform-13 text-platform-text'],
  },
  variants: {
    hasImage: {
      true: { body: ['items-start'] },
      false: { body: ['items-center'], details: ['flex-none basis-auto'] },
    },
  },
});
