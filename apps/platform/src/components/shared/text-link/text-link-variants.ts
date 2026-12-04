import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const TEXT_LINK_COLOUR_CLASSES = 'text-platform-brand-ink';

export const TEXT_LINK_STROKE_CLASSES =
  'underline decoration-platform-highlight decoration-2 underline-offset-3 hover:decoration-3';

export const textLinkVariants = tv({
  base: [
    'rounded-[2px] font-medium',
    focusRingClasses(FOCUS_RING_GROUND.SURFACE),
  ],
  variants: {
    isPlain: {
      true: ['text-platform-text hover:underline'],
      false: [TEXT_LINK_STROKE_CLASSES, TEXT_LINK_COLOUR_CLASSES],
    },
    hasPhoneTapArea: {
      true: [
        'max-md:relative',
        "max-md:before:absolute max-md:before:inset-x-0 max-md:before:top-1/2 max-md:before:h-11 max-md:before:-translate-y-1/2 max-md:before:content-['']",
      ],
    },
  },
  defaultVariants: { isPlain: false },
});

export const textLinkIconVariants = tv({
  base: ['mr-1.5 inline-block align-[-2px]'],
});
