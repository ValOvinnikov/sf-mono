import { POST_PAGE_TYPE, type TPageType } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';

const PAGE_PATH = {
  page_landing: routes.landingPage,
  [POST_PAGE_TYPE]: routes.post,
  page_topic: routes.topic,
  page_tag: routes.tag,
  page_privacyDocument: routes.privacyDocument,
  page_legalDocument: routes.legalDocument,
} satisfies Partial<Record<TPageType, (slug: string) => string>>;

const isAddressedPageType = (
  type: TMaybeUndefined<string>,
): type is keyof typeof PAGE_PATH => Boolean(type && type in PAGE_PATH);

export const pageAddress = (
  siteAddress: string,
  pageType: TMaybeUndefined<string>,
  slug: string,
): string => {
  const toPath = isAddressedPageType(pageType)
    ? PAGE_PATH[pageType]
    : routes.landingPage;

  return `${siteAddress}${toPath(slug)}`;
};
