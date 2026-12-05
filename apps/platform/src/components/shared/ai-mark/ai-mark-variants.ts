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
      [SIZE.XS]: { root: ['size-3.5'] },
      [SIZE.SM]: { root: ['size-4'] },
      [SIZE.LG]: { root: ['size-5'] },
      [SIZE.XL]: { root: ['size-6'] },
      [SIZE.XXL]: { root: ['size-12'] },
    },
    tone: {
      [SPINNER_TONE.TEXT]: {
        unlit: ['translate-y-[0.7px] fill-current'],
        lit: ['-translate-y-[0.7px] fill-current'],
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
    size: SIZE.XS,
    tone: SPINNER_TONE.TEXT,
  },
});

export type TAiMarkVariants = VariantProps<typeof aiMarkVariants>;
