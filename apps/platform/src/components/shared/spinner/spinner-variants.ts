import { SPINNER_TONE } from '@platform/constants/spinner';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';
import type { VariantProps } from 'tailwind-variants';

const HALF = [
  'absolute top-1/2 left-1/2 h-[32%] w-[64%] -translate-x-1/2 border-solid',
  'motion-reduce:animate-none',
];

const CREASED_UNLIT = ['translate-y-(--platform-ai-crease)'];
const CREASED_LIT = ['-translate-y-[calc(100%+var(--platform-ai-crease))]'];

export const spinnerVariants = tv({
  slots: {
    root: ['inline-flex items-center gap-2'],
    glyph: ['relative inline-block shrink-0'],
    disc: ['absolute -rotate-45'],
    orbit: [
      'absolute inset-0',
      'animate-platform-spinner-orbit motion-reduce:animate-none',
    ],
    unlit: [
      ...HALF,
      'rounded-[0_0_50%_50%/0_0_100%_100%]',
      'animate-platform-spinner-unlit',
    ],
    lit: [
      ...HALF,
      '-translate-y-full border-0 rounded-[50%_50%_0_0/100%_100%_0_0]',
      'animate-platform-spinner-lit',
    ],
    spark: ['absolute inset-0 size-full overflow-visible'],
    sparkPath: [
      'origin-center [transform-box:fill-box]',
      'animate-platform-ai-spinner-spark motion-reduce:animate-none',
    ],
    text: ['text-platform-14'],
  },
  variants: {
    size: {
      [SIZE.SM]: { glyph: ['size-3.5'], unlit: ['border'] },
      [SIZE.MD]: { glyph: ['size-4.5'], unlit: ['border-[1.25px]'] },
      [SIZE.LG]: { glyph: ['size-6'], unlit: ['border-platform-strong'] },
    },
    tone: {
      [SPINNER_TONE.BRAND]: {
        unlit: ['border-platform-logo-ink bg-platform-logo-ink'],
        lit: ['bg-platform-highlight'],
        spark: ['fill-platform-logo-ink'],
      },
      [SPINNER_TONE.TEXT]: {
        unlit: ['border-current bg-transparent'],
        lit: ['bg-current'],
        spark: ['fill-current'],
      },
      [SPINNER_TONE.ON_BRAND]: {
        unlit: [
          'border-platform-spinner-on-brand-line bg-platform-spinner-on-brand-unlit',
        ],
        lit: ['bg-platform-spinner-on-brand-lit'],
        spark: ['fill-platform-spinner-on-brand-lit'],
      },
    },
    hasSpark: {
      false: { root: ['text-platform-muted'], disc: ['inset-0'] },
      true: { disc: ['top-[37%] -left-[9%] size-[72%]'] },
    },
  },
  compoundVariants: [
    {
      hasSpark: true,
      tone: SPINNER_TONE.TEXT,
      class: {
        unlit: ['bg-current', ...CREASED_UNLIT],
        lit: CREASED_LIT,
      },
    },
    {
      hasSpark: true,
      tone: SPINNER_TONE.ON_BRAND,
      class: { unlit: ['bg-platform-spinner-on-brand-line'] },
    },
  ],
  defaultVariants: {
    size: SIZE.MD,
    tone: SPINNER_TONE.BRAND,
    hasSpark: false,
  },
});

export type TSpinnerVariants = VariantProps<typeof spinnerVariants>;
