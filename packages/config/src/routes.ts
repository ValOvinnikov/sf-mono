import { mapValues } from 'remeda';

import {
  COOKIE_STATEMENT_SLUG,
  NEWSLETTER_RESULT_SLUGS,
  PLAN_COMPARISON_ANCHOR_ID,
  type TLegalPageKind,
  type TLocaleIsoCode,
  type TNewsletterResult,
} from '@shinefold/config/constants';
import type {
  TMaybeNull,
  TMaybeUndefined,
  TNullable,
} from '@shinefold/config/types';

const toNewsletterLinkQuery = (token: string, locale?: TLocaleIsoCode) => {
  const tokenQuery = `token=${encodeURIComponent(token)}`;
  return locale ? `${tokenQuery}&lang=${locale}` : tokenQuery;
};

export const routes = {
  home: () => '/',
  blogIndex: (page = 1) => (page === 1 ? '/blog' : `/blog/page/${page}`),
  post: (slug: string) => `/blog/${slug}`,
  topic: (slug: string, page = 1) =>
    page === 1 ? `/topics/${slug}` : `/topics/${slug}/page/${page}`,
  tag: (slug: string, page = 1) =>
    page === 1 ? `/tags/${slug}` : `/tags/${slug}/page/${page}`,
  topics: () => '/topics',
  tags: () => '/tags',
  bookmarks: () => '/bookmarks',
  account: () => '/account',
  /** A Route Handler, not a page, so it's outside `[locale]`. */
  accountExport: () => '/api/account/export',
  signInError: () => '/api/sign-in-error',
  newsletterConfirm: (token: string, locale?: TLocaleIsoCode) =>
    `/api/newsletter/confirm?${toNewsletterLinkQuery(token, locale)}`,
  newsletterUnsubscribe: (token: string, locale?: TLocaleIsoCode) =>
    `/api/newsletter/unsubscribe?${toNewsletterLinkQuery(token, locale)}`,
  newsletterUnsubscribeSubmit: (locale?: TLocaleIsoCode) =>
    locale
      ? `/api/newsletter/unsubscribe?lang=${locale}`
      : '/api/newsletter/unsubscribe',
  newsletterUnsubscribeConfirmation: () => '/newsletter/unsubscribe',
  newsletterResult: (result: TNewsletterResult) =>
    `/newsletter/${NEWSLETTER_RESULT_SLUGS[result]}`,
  newsletterPostSendStatus: () => '/api/studio/newsletter-post/status',
  newsletterPostTestSend: () => '/api/studio/newsletter-post/test-send',
  newsletterPostSendNow: () => '/api/studio/newsletter-post/send-now',
  dashboardFeatures: () => '/dashboard/features',
  dashboardSubscribers: (page = 1) =>
    page > 1 ? `/dashboard/subscribers?page=${page}` : '/dashboard/subscribers',
  landingPage: (slug: string) => `/${slug}`,
  privacyDocument: (slug: string) => `/privacy/${slug}`,
  legalDocument: (slug: string) => `/legal/${slug}`,
  cookieStatement: () => routes.legalDocument(COOKIE_STATEMENT_SLUG),
  legalPageByKind: (kind: TLegalPageKind) => `/api/legal-page/${kind}`,
  privacy: () => '/privacy',
  legal: () => '/legal',
  switchLanguage: (to: string, from: string) =>
    `/api/switch-language?${new URLSearchParams({ to, from }).toString()}`,
  rssFeed: () => '/rss.xml',
  tagRssFeed: (slug: string) => `${routes.tag(slug)}/rss.xml`,
  pricingComparison: () => `/pricing#${PLAN_COMPARISON_ANCHOR_ID}`,
} as const;

export const pricingPageUrl = (marketingSiteUrl: string) =>
  new URL(routes.pricingComparison(), marketingSiteUrl).href;

const SLUG_PAGE_PATHS = {
  page_landing: routes.landingPage,
  page_post: routes.post,
  page_topic: (slug) => routes.topic(slug),
  page_tag: (slug) => routes.tag(slug),
  page_privacyDocument: routes.privacyDocument,
  page_legalDocument: routes.legalDocument,
} satisfies Record<string, (slug: string) => string>;

const isSlugPageType = (
  type: TNullable<string>,
): type is keyof typeof SLUG_PAGE_PATHS =>
  Boolean(type && type in SLUG_PAGE_PATHS);

/** Unlike `pageHref`, an empty slug still gives the page kind's path prefix. */
export const slugPagePath = (
  type: TNullable<string>,
  slug: string,
): TMaybeUndefined<string> =>
  isSlugPageType(type) ? SLUG_PAGE_PATHS[type](slug) : undefined;

const toSluggedHref =
  (type: keyof typeof SLUG_PAGE_PATHS) => (slug: TNullable<string>) =>
    slug ? slugPagePath(type, slug) : undefined;

const PAGE_HREF_BUILDERS = {
  page_home: () => routes.home(),
  page_postIndex: () => routes.blogIndex(),
  page_topicIndex: () => routes.topics(),
  page_tagIndex: () => routes.tags(),
  page_privacyIndex: () => routes.privacy(),
  page_legalIndex: () => routes.legal(),
  page_cookieStatement: () => routes.cookieStatement(),
  ...mapValues(SLUG_PAGE_PATHS, (_toPath, type) => toSluggedHref(type)),
} satisfies Record<
  string,
  (slug: TNullable<string>) => TMaybeUndefined<string>
>;

type TLinkablePageType = keyof typeof PAGE_HREF_BUILDERS;

const isLinkablePageType = (type: string): type is TLinkablePageType =>
  type in PAGE_HREF_BUILDERS;

export const pageHref = (
  type: TNullable<string>,
  slug?: TMaybeNull<string>,
): TMaybeUndefined<string> =>
  type && isLinkablePageType(type) ? PAGE_HREF_BUILDERS[type](slug) : undefined;
