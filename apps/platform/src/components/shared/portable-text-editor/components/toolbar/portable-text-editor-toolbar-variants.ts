import { SPLIT_FOCUS_RING_TOP_CLASSES } from '@platform/components/shared/portable-text-editor/editor-focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';

export const portableTextEditorToolbarVariants = tv({
  slots: {
    root: ['flex flex-col gap-2'],
    bar: ['flex', 'flex-wrap', 'items-center'],
    divider: ['mx-1', 'h-4', 'w-px', 'bg-platform-line'],
    checkedMenuItem: [
      'data-[checked]:bg-platform-selected-tint data-[checked]:font-semibold',
    ],
  },
  variants: {
    size: {
      [SIZE.SM]: {
        root: ['p-1 border-b border-platform-line-2 bg-platform-surface'],
        bar: ['gap-0.5'],
      },
      [SIZE.MD]: {
        root: [
          'rounded-t-platform-control border px-1.5 py-1',
          'border-platform-control-line bg-platform-surface-2',
        ],
        bar: ['gap-1'],
      },
    },
    isLongForm: {
      true: {
        root: [
          'sticky z-3 top-(--platform-sticky-editor-top) in-viewport-pinned:-top-(--platform-scroll-column-inset)',
        ],
      },
      false: {},
    },
    hasSplitRing: {
      true: { root: [SPLIT_FOCUS_RING_TOP_CLASSES] },
      false: {},
    },
  },
  defaultVariants: {
    size: SIZE.MD,
    isLongForm: false,
    hasSplitRing: false,
  },
});
