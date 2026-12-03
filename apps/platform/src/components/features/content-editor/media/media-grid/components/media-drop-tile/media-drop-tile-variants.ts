import { SELECTED_CHOICE_CLASSES } from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const mediaDropTileVariants = tv({
  slots: {
    root: [
      'flex aspect-square h-auto w-full flex-col items-center justify-center gap-1.5 p-3',
      'rounded-platform-control border border-dashed border-platform-control-line',
      'text-center whitespace-normal',
    ],
    title: ['font-semibold text-platform-text text-platform-12-5'],
  },
  variants: {
    isDragging: {
      true: { root: SELECTED_CHOICE_CLASSES },
    },
  },
});
