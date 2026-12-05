import { SPINNER_TONE } from '@platform/constants/spinner';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';
import type { VariantProps } from 'tailwind-variants';

import {
  SPINNER_LIT_HALF,
  SPINNER_ORBIT,
  SPINNER_UNLIT_HALF,
} from './spinner-variants';

export const aiSpinnerVariants = tv({
  slots: {
    root: ['relative inline-block shrink-0'],
    glyph: ['absolute top-[37%] -left-[9%] size-[72%] -rotate-45'],
    orbit: SPINNER_ORBIT,
    unlit: SPINNER_UNLIT_HALF,
    lit: SPINNER_LIT_HALF,
    spark: [
      'absolute top-[2.1%] left-[31.25%] size-[66.7%]',
      'animate-platform-ai-spinner-spark motion-reduce:animate-none',
    ],
  },
  variants: {
    size: {
      [SIZE.XS]: { root: ['size-3.5'] },
      [SIZE.MD]: { root: ['size-4.5'] },
      [SIZE.XL]: { root: ['size-6'] },
    },
    tone: {
      [SPINNER_TONE.TEXT]: {
        unlit: ['bg-current'],
        lit: ['bg-current'],
        spark: ['fill-current'],
      },
      [SPINNER_TONE.BRAND]: {
        unlit: ['bg-platform-logo-ink'],
        lit: ['bg-platform-highlight'],
        spark: ['fill-platform-logo-ink'],
      },
      [SPINNER_TONE.ON_BRAND]: {
        unlit: ['bg-platform-spinner-on-brand-line'],
        lit: ['bg-platform-spinner-on-brand-lit'],
        spark: ['fill-platform-spinner-on-brand-lit'],
      },
    },
  },
  defaultVariants: {
    size: SIZE.XS,
    tone: SPINNER_TONE.TEXT,
  },
});

export type TAiSpinnerVariants = VariantProps<typeof aiSpinnerVariants>;
