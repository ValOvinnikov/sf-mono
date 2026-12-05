import { tv } from '@platform/utils/tv/tv';

export const headingTextFieldVariants = tv({
  base: [],
  variants: {
    isTitle: {
      true: [
        'h-auto text-platform-20 leading-7 font-semibold md:text-platform-20 md:leading-7',
      ],
      false: [
        'min-h-[68px] resize-none field-sizing-content',
        'text-platform-16 leading-6 text-platform-muted md:text-platform-15',
        'placeholder:text-platform-muted',
      ],
    },
    isWriting: {
      false: [
        'border-platform-line',
        'not-data-[invalid]:not-read-only:hover:border-platform-control-line',
      ],
    },
  },
});
