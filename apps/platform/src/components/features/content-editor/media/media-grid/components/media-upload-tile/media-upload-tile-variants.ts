import { tv } from '@platform/utils/tv/tv';

export const mediaUploadTileVariants = tv({
  slots: {
    root: [
      'flex aspect-square min-w-0 flex-col justify-between gap-1.5 p-2.5',
      'rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    name: ['block truncate font-semibold text-platform-text text-platform-12'],
    status: ['flex flex-col gap-1.5'],
    message: ['text-platform-12 leading-platform-1-45'],
    dismiss: ['self-start'],
  },
  variants: {
    isProblem: {
      true: {
        root: ['border-platform-bad-line bg-platform-bad-weak'],
        message: ['text-platform-bad'],
      },
      false: {
        message: ['text-platform-muted'],
      },
    },
  },
});
