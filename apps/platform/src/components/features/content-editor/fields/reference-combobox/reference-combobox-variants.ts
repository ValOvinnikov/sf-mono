import { textInputVariants } from '@platform/components/shared/text-input/text-input-variants';
import { tv } from '@platform/utils/tv/tv';

export const referenceComboboxVariants = tv({
  slots: {
    group: ['relative'],
    input: [textInputVariants(), 'pr-28'],
    adornments: [
      'pointer-events-none absolute inset-y-0 right-0 flex items-center gap-1 pr-1',
    ],
    kind: ['truncate text-platform-12 text-platform-muted'],
    trigger: [
      'pointer-events-auto flex size-8 items-center justify-center text-platform-muted',
    ],
  },
  variants: {
    isInert: {
      true: { input: [textInputVariants({ isReadOnly: true })] },
      false: {},
    },
  },
  defaultVariants: { isInert: false },
});
