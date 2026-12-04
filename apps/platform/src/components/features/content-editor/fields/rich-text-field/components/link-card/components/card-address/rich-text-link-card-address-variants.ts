import { tv } from '@platform/utils/tv/tv';

export const richTextLinkCardAddressVariants = tv({
  slots: {
    root: [
      'flex min-w-0 font-platform-mono text-platform-12 whitespace-nowrap text-platform-muted',
    ],
    head: ['min-w-0 truncate'],
    tail: ['shrink-0'],
  },
});
