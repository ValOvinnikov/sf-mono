import { SPINNER_TONE } from '@platform/constants/spinner';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';
import type { VariantProps } from 'tailwind-variants';

export const aiMarkVariants = tv({
  slots: {
    root: ['shrink-0 overflow-visible'],
    unlit: [],
    lit: [],
    spark: [],
  },
  variants: {
    size: {
      [SIZE.SM]: { root: ['size-3.5'] },
      [SIZE.XS]: { root: ['size-4'] },
      [SIZE.XL]: { root: ['size-5'] },
      [SIZE.LG]: { root: ['size-6'] },
      [SIZE.XXL]: { root: ['size-12'] },
    },
    tone: {
      [SPINNER_TONE.TEXT]: {
        unlit: [
          'translate-y-(--platform-ai-crease) fill-current [transform-box:fill-box]',
        ],
        lit: [
          '-translate-y-(--platform-ai-crease) fill-current [transform-box:fill-box]',
        ],
        spark: ['fill-current'],
      },
      [SPINNER_TONE.BRAND]: {
        unlit: ['fill-platform-logo-ink'],
        lit: ['fill-platform-highlight'],
        spark: ['fill-platform-logo-ink'],
      },
      [SPINNER_TONE.ON_BRAND]: {
        unlit: ['fill-platform-spinner-on-brand-line'],
        lit: ['fill-platform-spinner-on-brand-lit'],
        spark: ['fill-platform-spinner-on-brand-lit'],
      },
    },
  },
  defaultVariants: {
    size: SIZE.SM,
    tone: SPINNER_TONE.TEXT,
  },
});

export type TAiMarkVariants = VariantProps<typeof aiMarkVariants>;
