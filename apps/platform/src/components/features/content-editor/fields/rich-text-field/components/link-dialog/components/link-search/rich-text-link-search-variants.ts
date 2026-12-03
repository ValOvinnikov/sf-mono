import { textInputVariants } from '@platform/components/shared/text-input/text-input-variants';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { insetFocusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const richTextLinkSearchVariants = tv({
  slots: {
    root: ['flex flex-col gap-2'],
    input: [textInputVariants()],
    list: [
      'max-h-64 overflow-y-auto rounded-platform-control border border-platform-line p-1',
      'empty:hidden',
    ],
    status: ['flex px-2 py-2'],
    empty: ['px-2 py-2 text-platform-13-5 text-platform-muted empty:hidden'],
    item: [
      'flex min-h-11 cursor-pointer items-center rounded-platform-control px-2 py-1.5 outline-none',
      'data-[highlighted]:bg-platform-hover-tint data-[selected]:bg-platform-hover-tint',
      insetFocusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
  },
});
