import { hasLength } from '@shinefold/utils/primitives';

import type { TMaybeNull, TNullable } from '@shinefold/config/types';

export type TLandingDescendant = {
  slug?: TNullable<string>;
  children?: TNullable<TLandingDescendant[]>;
};

export const toPath = (
  slugsFromPageToRoot: readonly TNullable<string>[],
): TMaybeNull<string> =>
  hasLength(slugsFromPageToRoot) && slugsFromPageToRoot.every(Boolean)
    ? `/${[...slugsFromPageToRoot].reverse().join('/')}`
    : null;

export const descendantPaths = (
  base: string,
  nodes: TNullable<TLandingDescendant[]>,
): string[] =>
  (nodes ?? []).flatMap(({ slug, children }) =>
    slug
      ? [`${base}/${slug}`, ...descendantPaths(`${base}/${slug}`, children)]
      : [],
  );
