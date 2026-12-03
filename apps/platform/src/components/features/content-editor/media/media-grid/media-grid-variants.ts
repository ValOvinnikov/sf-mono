import { tv } from '@platform/utils/tv/tv';

export const mediaGridVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    dropArea: ['-m-1.5 rounded-platform-12 p-1.5'],
    tiles: [],
    leading: ['grid grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-3'],
    empty: ['flex flex-col gap-1'],
    emptyTitle: ['font-semibold text-platform-text text-platform-13-5'],
    footer: [
      'flex flex-wrap items-center justify-between gap-3',
      'text-platform-muted text-platform-12',
    ],
  },
  variants: {
    isChoosing: {
      true: {
        tiles: ['grid grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-3'],
        leading: ['contents'],
      },
    },
    isDragging: {
      true: { dropArea: ['bg-platform-selected-tint'] },
    },
  },
});
