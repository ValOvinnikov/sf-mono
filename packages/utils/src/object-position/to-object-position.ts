export const toPercent = (fraction: number): string => `${fraction * 100}%`;

export const toObjectPosition = ({ x, y }: { x: number; y: number }): string =>
  `${toPercent(x)} ${toPercent(y)}`;
