import type {
  PARITY_GEOMETRY_PROPERTIES,
  PARITY_STYLE_PROPERTIES,
} from '@platform/constants/parity-properties';
import type { TPreviewDevice } from '@platform/constants/preview';

export type TParityProperty =
  | (typeof PARITY_GEOMETRY_PROPERTIES)[number]
  | (typeof PARITY_STYLE_PROPERTIES)[number];

export type TParityValue = number | string;

export type TParityMeasure = Record<TParityProperty, TParityValue>;

export type TParityFailure = {
  element: string;
  property: string;
  board: TParityValue;
  screen: TParityValue;
};

export type TParityResult = {
  screen: string;
  board: string;
  device: TPreviewDevice;
  elements: string[];
  outdated: string[];
  failures: TParityFailure[];
  boardShot: string;
  screenShot: string;
};
