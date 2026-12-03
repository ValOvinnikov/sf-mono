import { slugPagePath } from '@shinefold/config/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const pageAddress = (
  siteAddress: string,
  pageType: TMaybeUndefined<string>,
  slug: string,
  parentAddress?: string,
): TMaybeUndefined<string> => {
  const path = parentAddress
    ? `${parentAddress}/${slug}`
    : slugPagePath(pageType, slug);

  return path && `${siteAddress}${path}`;
};
