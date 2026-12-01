export const TOPIC_FIELD = 'topic';
export const TAG_FIELD = 'tag';

type TTaxonomyPage = { termType: string; pageType: string; termField: string };

export const TAXONOMY_PAGES: readonly TTaxonomyPage[] = [
  { termType: 'blog_topic', pageType: 'page_topic', termField: TOPIC_FIELD },
  { termType: 'blog_tag', pageType: 'page_tag', termField: TAG_FIELD },
];
