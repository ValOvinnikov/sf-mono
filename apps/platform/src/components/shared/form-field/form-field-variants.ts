import { FIELD_APPEARANCE } from '@platform/constants/field-appearance';
import { tv } from '@platform/utils/tv/tv';

export const formFieldVariants = tv({
  slots: {
    root: ['flex flex-col'],
    header: ['flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5'],
    label: ['flex items-center gap-[7px]', 'font-semibold text-platform-text'],
    hint: [],
    error: ['text-platform-bad'],
  },
  variants: {
    isLabelHidden: {
      true: { label: ['sr-only'] },
    },
    isHeaderHidden: {
      true: { header: ['sr-only'] },
    },
    isHintHidden: {
      true: { hint: ['sr-only'] },
    },
    appearance: {
      [FIELD_APPEARANCE.DEFAULT]: {
        root: ['gap-[5px]'],
        label: ['text-platform-13'],
        error: ['text-platform-11-5'],
      },
      [FIELD_APPEARANCE.WIZARD]: {
        root: ['gap-1.5'],
        label: ['text-platform-13-5'],
        hint: ['leading-platform-1-45'],
        error: ['text-platform-12 leading-platform-1-45 font-medium'],
      },
    },
  },
  defaultVariants: {
    appearance: FIELD_APPEARANCE.DEFAULT,
  },
});
