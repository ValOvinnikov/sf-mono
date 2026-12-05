import { FIELD_APPEARANCE } from '@platform/constants/field-appearance';
import { FIELD_TINT } from '@platform/constants/field-tint';
import { DISABLED_READONLY_SURFACE_CLASSES } from '@platform/utils/disabled-state-classes/disabled-state-classes';
import {
  FIELD_FOCUS_CLASSES,
  FIELD_INPUT_LINE_HEIGHT_CLASSES,
  FIELD_SURFACE_CLASSES,
} from '@platform/utils/field-surface-classes/field-surface-classes';
import { INVALID_SURFACE_CLASSES } from '@platform/utils/invalid-state-classes/invalid-state-classes';
import { tv } from '@platform/utils/tv/tv';
import type { VariantProps } from 'tailwind-variants';

export const textInputVariants = tv({
  base: [
    'w-full',
    FIELD_SURFACE_CLASSES,
    FIELD_FOCUS_CLASSES,
    INVALID_SURFACE_CLASSES,
  ],
  variants: {
    appearance: {
      [FIELD_APPEARANCE.DEFAULT]: '',
      [FIELD_APPEARANCE.WIZARD]: 'md:px-3 md:py-0 md:text-platform-14',
    },
    isMultiline: {
      true: '',
      false: `h-platform-control ${FIELD_INPUT_LINE_HEIGHT_CLASSES}`,
    },
    isDisabled: {
      true: `${DISABLED_READONLY_SURFACE_CLASSES} text-platform-muted cursor-not-allowed`,
    },
    isReadOnly: {
      true: `${DISABLED_READONLY_SURFACE_CLASSES} text-platform-muted`,
    },
    tint: {
      [FIELD_TINT.SUGGESTED]: 'bg-platform-brand-weak',
      [FIELD_TINT.WRITING]:
        'border-platform-control-line bg-platform-bg text-platform-muted',
    },
  },
  defaultVariants: {
    isMultiline: false,
  },
});

export type TTextInputVariants = VariantProps<typeof textInputVariants>;
