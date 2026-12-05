import { ICON_SOLO_SIZE_CLASSES } from '@platform/utils/icon-solo-size-classes/icon-solo-size-classes';
import { tv } from '@platform/utils/tv/tv';

export const guideTreeItemVariants = tv({
  slots: {
    line: ['flex items-center gap-1'],
    foldSpace: [ICON_SOLO_SIZE_CLASSES, 'flex-none'],
    count: ['text-platform-12 text-platform-muted tabular-nums'],
  },
});
