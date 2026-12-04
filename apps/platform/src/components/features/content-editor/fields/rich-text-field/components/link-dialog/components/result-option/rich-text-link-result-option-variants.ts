import { tv } from '@platform/utils/tv/tv';

export const richTextLinkResultOptionVariants = tv({
  slots: {
    details: [
      'flex min-w-0 items-baseline gap-1 text-platform-12 text-platform-muted',
    ],
    kind: [
      "shrink-0 whitespace-nowrap not-first:before:me-1 not-first:before:content-['·']",
    ],
  },
});
