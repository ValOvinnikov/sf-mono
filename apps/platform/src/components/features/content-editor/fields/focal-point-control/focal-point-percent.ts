import { FOCAL_POINT_MAX_PERCENT } from '@platform/constants/focal-point';
import { clamp } from 'remeda';

export const toWholePercent = (fraction: number) =>
  Math.round(fraction * FOCAL_POINT_MAX_PERCENT);

export const toPercentStepFraction = (value: number) =>
  clamp(toWholePercent(value) / FOCAL_POINT_MAX_PERCENT, { min: 0, max: 1 });
