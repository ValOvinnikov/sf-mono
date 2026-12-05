import { tv } from '@platform/utils/tv/tv';

export const guideTreeItemVariants = tv({
  slots: {
    line: ['flex items-center gap-1'],
    foldSpace: ['size-7 flex-none'],
    count: ['text-platform-12 text-platform-muted tabular-nums'],
  },
});
