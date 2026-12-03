import type { TMaybeUndefined } from '@shinefold/config';

export const hasNamedEntry = (
  entries: TMaybeUndefined<readonly { name: string }[]>,
  name: string,
): boolean => entries?.some((entry) => entry.name === name) ?? false;
