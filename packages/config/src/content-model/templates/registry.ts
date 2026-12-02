import { TAXONOMY_LIST_MODULE_TYPE } from '@shinefold/config/content-model/fields';
import {
  rule,
  type TContentType,
} from '@shinefold/config/content-model/format';

import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';

import { templateType } from './template-type';

const HERO_BLOG = 'module_heroBlog';
const POST_LIST = 'module_postList';
const POST_LATEST = 'module_postLatest';
const POST_FEATURED = 'module_postFeatured';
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

const HOME_MODULES = [
  CONTENT,
  POST_LATEST,
  TAXONOMY_LIST_MODULE_TYPE,
  POST_FEATURED,
  ...SHOWCASE_MODULES,
];

const LANDING_MODULES = [
  CONTENT,
  POST_LATEST,
  POST_FEATURED,
  TAXONOMY_LIST_MODULE_TYPE,
  ...SHOWCASE_MODULES,
  'module_sectionPages',
];

const TERM_MODULES = [
  POST_LIST,
  POST_LATEST,
  TAXONOMY_LIST_MODULE_TYPE,
  CONTENT,
  FAQ,
];

const landingLayoutTemplate = (name: string) =>
  templateType({ name, heroes: EVERY_HERO, modules: LANDING_MODULES });

const termTemplate = (name: string) =>
  templateType({
    name,
    heroes: [HERO_BLOG],
    modules: TERM_MODULES,
    once: [POST_LIST],
  });

const taxonomyIndexTemplate = (name: string) =>
  templateType({
    name,
    heroes: [HERO_BLOG],
    modules: [TAXONOMY_LIST_MODULE_TYPE, POST_LATEST, CONTENT],
    once: [TAXONOMY_LIST_MODULE_TYPE],
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND)],
  });

export const templateContentTypes: readonly TContentType[] = [
  templateType({
    name: 'template_home',
    heroes: EVERY_HERO,
    modules: HOME_MODULES,
  }),
  landingLayoutTemplate('template_landing'),
  templateType({
    name: 'template_postIndex',
    heroes: [HERO_BLOG],
    modules: [
      POST_LIST,
      POST_FEATURED,
      TAXONOMY_LIST_MODULE_TYPE,
      CONTENT,
      POST_LATEST,
    ],
    once: [POST_LIST],
  }),
  taxonomyIndexTemplate('template_topicIndex'),
  termTemplate('template_topic'),
  taxonomyIndexTemplate('template_tagIndex'),
  termTemplate('template_tag'),
  landingLayoutTemplate('template_privacyIndex'),
  landingLayoutTemplate('template_legalIndex'),
];
