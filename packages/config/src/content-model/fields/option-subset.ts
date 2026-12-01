import { mapToObj } from 'remeda';

export const toOptionSubset = <TValue extends string>(
  values: readonly TValue[],
): Readonly<Record<TValue, TValue>> =>
  mapToObj(values, (value) => [value, value]);
