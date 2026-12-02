import { slugPagePath } from '@shinefold/config/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const pageAddress = (
  siteAddress: string,
  pageType: TMaybeUndefined<string>,
  slug: string,
): TMaybeUndefined<string> => {
  const path = slugPagePath(pageType, slug);

  return path && `${siteAddress}${path}`;
};
