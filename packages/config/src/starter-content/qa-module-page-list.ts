import type { Template_landing } from '@shinefold/config/content-model/generated/content-types';
import type { TModuleKind } from '@shinefold/config/types';

import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';

export type TQaModulePage = {
  key: string;
  title: string;
  hero?: string;
  module?: { id: string; type: TModuleKind<Template_landing> };
};

const ids = STARTER_DOCUMENT_IDS;
const qaIds = QA_DOCUMENT_IDS;

const STATS_MODULE = { id: ids.BUSINESS_STATS, type: 'module_stats' } as const;

export const QA_GROWTH_MODULE_PAGE: TQaModulePage = {
  key: 'growth-stats',
  title: 'Stats',
  module: STATS_MODULE,
};

export const QA_MODULE_PAGES: readonly TQaModulePage[] = [
  { key: 'hero-blog', title: 'Blog Hero', hero: ids.BLOG_HERO },
  { key: 'hero-statement', title: 'Statement Hero', hero: ids.BUSINESS_HERO },
  { key: 'hero-profile', title: 'Profile Hero', hero: ids.PORTFOLIO_HERO },
  {
    key: 'content',
    title: 'Content',
    module: { id: ids.BUSINESS_INTRO, type: 'module_content' },
  },
  {
    key: 'call-to-action',
    title: 'Call to Action',
    module: { id: ids.BLOG_CTA, type: 'module_cta' },
  },
  {
    key: 'latest-posts',
    title: 'Latest Posts',
    module: { id: ids.BLOG_LATEST_POSTS, type: 'module_postLatest' },
  },
  {
    key: 'featured-posts',
    title: 'Featured Posts',
    module: { id: qaIds.POST_FEATURED, type: 'module_postFeatured' },
  },
  {
    key: 'taxonomy-list',
    title: 'Taxonomy List',
    module: { id: ids.BLOG_TOPIC_LIST, type: 'module_taxonomyList' },
  },
  {
    key: 'feature-list',
    title: 'Feature List',
    module: { id: ids.BUSINESS_FEATURE_LIST, type: 'module_featureList' },
  },
  {
    key: 'feature-highlights',
    title: 'Feature Highlights',
    module: { id: ids.PRODUCT_HIGHLIGHTS, type: 'module_featureHighlights' },
  },
  {
    key: 'logo-wall',
    title: 'Logo Wall',
    module: { id: ids.BUSINESS_LOGO_WALL, type: 'module_logoWall' },
  },
  {
    key: 'testimonial',
    title: 'Testimonial',
    module: { id: ids.BUSINESS_TESTIMONIAL, type: 'module_testimonial' },
  },
  {
    key: 'team',
    title: 'Team',
    module: { id: ids.BUSINESS_TEAM, type: 'module_team' },
  },
  { key: 'stats', title: 'Stats', module: STATS_MODULE },
  {
    key: 'timeline',
    title: 'Timeline',
    module: { id: ids.PORTFOLIO_TIMELINE, type: 'module_timeline' },
  },
  {
    key: 'faq',
    title: 'FAQ',
    module: { id: ids.BUSINESS_FAQ, type: 'module_faq' },
  },
  {
    key: 'embed',
    title: 'Embed',
    module: { id: qaIds.EMBED, type: 'module_embed' },
  },
  {
    key: 'pricing',
    title: 'Pricing',
    module: { id: ids.PRODUCT_PRICING, type: 'module_pricing' },
  },
  {
    key: 'contact-form',
    title: 'Contact Form',
    module: { id: qaIds.CONTACT_FORM, type: 'module_contactForm' },
  },
  {
    key: 'cookie-settings',
    title: 'Cookie Settings',
    module: { id: qaIds.COOKIE_SETTINGS, type: 'module_cookieSettings' },
  },
  {
    key: 'newsletter',
    title: 'Newsletter Signup',
    module: { id: qaIds.NEWSLETTER, type: 'module_newsletter' },
  },
];
