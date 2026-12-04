import { headingVariants } from '@platform/components/shared/heading/heading-variants';
import { tv } from '@platform/utils/tv/tv';

export const headingTextFieldVariants = tv({
  slots: {
    root: ['flex flex-col gap-1'],
    label: ['sr-only'],
    control: [
      'h-auto rounded-none border-0 bg-transparent px-0 py-0.5 shadow-none',
      'placeholder:text-platform-muted',
    ],
    problem: ['text-platform-11-5 text-platform-bad'],
  },
  variants: {
    isTitle: {
      true: {
        control: headingVariants({ size: 'pageTitle' }),
      },
      false: {
        control: [
          'resize-none field-sizing-content',
          'text-platform-16 leading-6 text-platform-muted md:text-platform-15',
        ],
      },
    },
  },
});
