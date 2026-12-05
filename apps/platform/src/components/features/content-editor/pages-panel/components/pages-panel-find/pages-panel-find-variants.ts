import { tv } from '@platform/utils/tv/tv';

export const pagesPanelFindVariants = tv({
  slots: {
    control: ['relative'],
    icon: [
      'pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-platform-muted',
    ],
    input: ['ps-8 [&::-webkit-search-cancel-button]:appearance-none'],
  },
});
