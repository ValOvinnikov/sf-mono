import type { TMaybeNull } from '@shinefold/config';

export const blankToNull = (value: string): TMaybeNull<string> => {
  const trimmedValue = value.trim();
  return trimmedValue === '' ? null : trimmedValue;
};
