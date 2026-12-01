import type { TMaybeUndefined } from '@shinefold/config/types';

type TTaxonomyPage = { termType: string; pageType: string; termField: string };

const TAXONOMY_PAGES: readonly TTaxonomyPage[] = [
  { termType: 'blog_topic', pageType: 'page_topic', termField: 'topic' },
  { termType: 'blog_tag', pageType: 'page_tag', termField: 'tag' },
];

export function findTaxonomyPageByTermType(
  termType: string,
): TMaybeUndefined<TTaxonomyPage> {
  return TAXONOMY_PAGES.find((page) => page.termType === termType);
}

export function findTaxonomyPageByPageType(
  pageType: string,
): TMaybeUndefined<TTaxonomyPage> {
  return TAXONOMY_PAGES.find((page) => page.pageType === pageType);
}
