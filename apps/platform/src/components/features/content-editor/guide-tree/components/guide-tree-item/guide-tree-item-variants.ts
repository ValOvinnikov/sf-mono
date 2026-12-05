import { ICON_SOLO_SIZE_CLASSES } from '@platform/utils/icon-solo-size-classes/icon-solo-size-classes';
import { tv } from '@platform/utils/tv/tv';

export const guideTreeItemVariants = tv({
  slots: {
    line: ['flex items-center gap-1'],
    foldSpace: [ICON_SOLO_SIZE_CLASSES, 'flex-none'],
    count: ['text-platform-12 text-platform-muted tabular-nums'],
    menu: ['flex'],
  },
  variants: {
    isCompact: {
      true: {
        line: ['group/line relative'],
        menu: [
          'absolute end-0 rounded-platform-control bg-platform-surface opacity-0',
          'group-hover/line:opacity-100 focus-within:opacity-100 has-[[data-popup-open]]:opacity-100 pointer-coarse:opacity-100',
        ],
      },
    },
  },
});
