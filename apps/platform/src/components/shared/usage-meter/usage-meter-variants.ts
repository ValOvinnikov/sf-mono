import { METER_TONE } from '@platform/constants/meter';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';
import type { VariantProps } from 'tailwind-variants';

export const usageMeterVariants = tv({
  slots: {
    root: ['w-full'],
    track: ['block w-full overflow-hidden rounded-full bg-platform-line'],
    indicator: ['block h-full rounded-full'],
  },
  variants: {
    tone: {
      [METER_TONE.BRAND]: { indicator: ['bg-platform-brand'] },
      [METER_TONE.WARN]: { indicator: ['bg-platform-warn'] },
      [METER_TONE.BAD]: { indicator: ['bg-platform-bad'] },
    },
    isFull: {
      true: { indicator: ['rounded-none'] },
    },
    size: {
      [SIZE.SM]: { track: ['h-1.5'] },
      [SIZE.MD]: { track: ['h-2'] },
    },
  },
});

export type TUsageMeterVariants = VariantProps<typeof usageMeterVariants>;
