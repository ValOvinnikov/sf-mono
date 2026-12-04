import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';

const QUERY_SEPARATOR = '?';
const FRAGMENT_SEPARATOR = '#';

export const withHrefSearchParam = (
  href: string,
  name: string,
  value: TMaybeUndefined<string>,
): string => {
  const [address = href, ...fragment] = href.split(FRAGMENT_SEPARATOR);
  const [path = address, query] = address.split(QUERY_SEPARATOR);
  const params = new URLSearchParams(query);
  const before = params.toString();

  if (isUndefined(value)) {
    params.delete(name);
  } else {
    params.set(name, value);
  }

  const search = params.toString();
  if (search === before) return href;

  return [
    search ? `${path}${QUERY_SEPARATOR}${search}` : path,
    ...fragment,
  ].join(FRAGMENT_SEPARATOR);
};
