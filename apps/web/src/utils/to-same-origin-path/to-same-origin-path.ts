import type { TMaybeUndefined } from '@shinefold/config';

export const toSameOriginPath = (
  address: string,
  currentHref: string,
): TMaybeUndefined<string> => {
  const current = new URL(currentHref);
  const target = URL.canParse(address, current)
    ? new URL(address, current)
    : undefined;
  if (target?.origin !== current.origin) return undefined;

  const { pathname, search, hash } = target;
  return `${pathname}${search}${hash}`;
};
