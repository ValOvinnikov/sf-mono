import {
  modulesField,
  TAXONOMY_LIST_MODULE_TYPE,
} from '@shinefold/config/content-model/fields';

type TTemplateSections = {
  heroes: readonly string[];
  modules: readonly string[];
  once?: readonly string[];
};

const HERO_BLOG = 'module_heroBlog';
const POST_LIST = 'module_postList';
const POST_LATEST = 'module_postLatest';
const POST_FEATURED = 'module_postFeatured';
const POST_RELATED = 'module_postRelated';
const CONTENT = 'module_content';
const FAQ = 'module_faq';

const EVERY_HERO = [HERO_BLOG, 'module_heroStatement', 'module_heroProfile'];

const SHOWCASE_MODULES = [
  'module_featureList',
  'module_featureHighlights',
  'module_logoWall',
  'module_testimonial',
  'module_team',
  'module_stats',
  'module_timeline',
  FAQ,
  'module_embed',
  'module_pricing',
  'module_contactForm',
  'module_cookieSettings',
];

const LANDING_LAYOUT: TTemplateSections = {
  heroes: EVERY_HERO,
  modules: [
    CONTENT,
    POST_LATEST,
    POST_FEATURED,
    TAXONOMY_LIST_MODULE_TYPE,
    ...SHOWCASE_MODULES,
    'module_sectionPages',
  ],
};

const TERM_LAYOUT: TTemplateSections = {
  heroes: [HERO_BLOG],
  modules: [POST_LIST, POST_LATEST, TAXONOMY_LIST_MODULE_TYPE, CONTENT, FAQ],
  once: [POST_LIST],
};

const TAXONOMY_INDEX_LAYOUT: TTemplateSections = {
  heroes: [HERO_BLOG],
  modules: [TAXONOMY_LIST_MODULE_TYPE, POST_LATEST, CONTENT],
  once: [TAXONOMY_LIST_MODULE_TYPE],
};

export const TEMPLATE_SECTIONS = {
  template_home: {
    heroes: EVERY_HERO,
    modules: [
      CONTENT,
      POST_LATEST,
      TAXONOMY_LIST_MODULE_TYPE,
      POST_FEATURED,
      ...SHOWCASE_MODULES,
    ],
  },
  template_landing: LANDING_LAYOUT,
  template_post: {
    heroes: EVERY_HERO,
    modules: [POST_RELATED, POST_LATEST, TAXONOMY_LIST_MODULE_TYPE],
    once: [POST_RELATED],
  },
  template_postIndex: {
    heroes: [HERO_BLOG],
    modules: [
      POST_LIST,
      POST_FEATURED,
      TAXONOMY_LIST_MODULE_TYPE,
      CONTENT,
      POST_LATEST,
    ],
    once: [POST_LIST],
  },
  template_topicIndex: TAXONOMY_INDEX_LAYOUT,
  template_topic: TERM_LAYOUT,
  template_tagIndex: TAXONOMY_INDEX_LAYOUT,
  template_tag: TERM_LAYOUT,
  template_privacyIndex: LANDING_LAYOUT,
  template_legalIndex: LANDING_LAYOUT,
} as const satisfies Record<string, TTemplateSections>;

export type TTemplateType = keyof typeof TEMPLATE_SECTIONS;

export const templateModulesField = (type: TTemplateType) => {
  const { modules, once }: TTemplateSections = TEMPLATE_SECTIONS[type];

  return modulesField({ extend: modules, once });
};
