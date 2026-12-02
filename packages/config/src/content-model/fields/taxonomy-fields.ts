import { TAXONOMY_KIND, type TTaxonomyKind } from '@shinefold/config/constants';

export const TOPIC_FIELD = 'topic';
export const TAG_FIELD = 'tag';
export const TAXONOMY_KIND_FIELD = 'taxonomy';
export const TAXONOMY_LIST_FIELD = 'taxonomyList';
export const TAXONOMY_LIST_MODULE_TYPE = 'module_taxonomyList';

type TTaxonomyPage = { termType: string; pageType: string; termField: string };

export const TAXONOMY_PAGES: readonly TTaxonomyPage[] = [
  { termType: 'blog_topic', pageType: 'page_topic', termField: TOPIC_FIELD },
  { termType: 'blog_tag', pageType: 'page_tag', termField: TAG_FIELD },
];

type TTaxonomyIndex = { type: string; kind: TTaxonomyKind };

export const TAXONOMY_INDEXES: readonly TTaxonomyIndex[] = [
  { type: 'page_topicIndex', kind: TAXONOMY_KIND.TOPICS },
  { type: 'template_topicIndex', kind: TAXONOMY_KIND.TOPICS },
  { type: 'page_tagIndex', kind: TAXONOMY_KIND.TAGS },
  { type: 'template_tagIndex', kind: TAXONOMY_KIND.TAGS },
];
