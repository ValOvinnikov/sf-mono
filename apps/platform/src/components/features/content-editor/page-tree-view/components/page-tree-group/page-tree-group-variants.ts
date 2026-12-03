import { tv } from '@platform/utils/tv/tv';

export const pageTreeGroupVariants = tv({
  slots: {
    root: ['border-t border-platform-line first-of-type:border-t-0'],
    heading: [
      'border-b border-platform-line bg-platform-surface-2 px-platform-cell-inset py-2',
      'text-platform-11 leading-normal font-bold text-platform-muted uppercase tracking-platform-caps',
    ],
  },
});
