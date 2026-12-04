import type { TValueOf } from '@shinefold/config/utils';

export const SEGMENTED_LAYOUT = {
  FIT: 'FIT',
  WIDE: 'WIDE',
  SINGLE_ROW: 'SINGLE_ROW',
  STRIP: 'STRIP',
  COMPACT_STRIP: 'COMPACT_STRIP',
} as const;

export type TSegmentedLayout = TValueOf<typeof SEGMENTED_LAYOUT>;

export const SEGMENTED_STRIP_LAYOUTS: readonly TSegmentedLayout[] = [
  SEGMENTED_LAYOUT.STRIP,
  SEGMENTED_LAYOUT.COMPACT_STRIP,
];

export const SEGMENTED_RADIO_LAYOUT = {
  TRACK: 'TRACK',
  TILES: 'TILES',
} as const;

export type TSegmentedRadioLayout = TValueOf<typeof SEGMENTED_RADIO_LAYOUT>;
