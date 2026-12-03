import { clamp } from 'remeda';

const PERCENT = 100;

export const toWholePercent = (fraction: number) =>
  Math.round(fraction * PERCENT);

export const toPercentLength = (fraction: number) => `${fraction * PERCENT}%`;

export const toPercentStepFraction = (value: number) =>
  clamp(toWholePercent(value) / PERCENT, { min: 0, max: 1 });
