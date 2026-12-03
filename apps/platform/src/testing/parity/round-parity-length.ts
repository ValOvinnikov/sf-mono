const HUNDREDTHS = 100;

export const roundParityLength = (value: number) =>
  Math.round(value * HUNDREDTHS) / HUNDREDTHS;
