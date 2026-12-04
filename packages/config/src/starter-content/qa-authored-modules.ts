import {
  BRAND_VARIANT,
  NEWSLETTER_VARIANT,
  POST_SOURCE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  Module_contactForm,
  Module_cookieSettings,
  Module_embed,
  Module_newsletter,
  Module_postFeatured,
} from '@shinefold/config/content-model/generated/content-types';

import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import type { TStarterModule } from './starter-document';
import {
  keyedReference,
  localizedString,
  moduleHeadingBlock,
} from './starter-fields';

const QA_EMBED_URL = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ';
const FEATURED_POSTS_LIMIT = 3;

export function buildQaNewsletterModule(
  locale: TLocaleIsoCode,
): TStarterModule<Module_newsletter> {
  return {
    _id: QA_DOCUMENT_IDS.NEWSLETTER,
    _type: 'module_newsletter',
    title: 'QA Newsletter',
    brandVariant: BRAND_VARIANT.SECONDARY,
    variant: NEWSLETTER_VARIANT.FULL,
    headingBlock: moduleHeadingBlock(locale, 'Subscribe to the newsletter'),
  };
}

export function buildQaAuthoredModules(
  locale: TLocaleIsoCode,
  featuredPostIds: readonly string[],
): TQaDocumentUnion[] {
  return [
    {
      _id: QA_DOCUMENT_IDS.CONTACT_FORM,
      _type: 'module_contactForm',
      title: 'QA Contact Form',
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, 'Get in touch'),
      successMessage: localizedString(locale, 'Thanks, we will reply soon.'),
    } satisfies TStarterModule<Module_contactForm>,
    {
      _id: QA_DOCUMENT_IDS.COOKIE_SETTINGS,
      _type: 'module_cookieSettings',
      title: 'QA Cookie Settings',
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, 'Cookie settings'),
    } satisfies TStarterModule<Module_cookieSettings>,
    {
      _id: QA_DOCUMENT_IDS.EMBED,
      _type: 'module_embed',
      title: 'QA Embed',
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, 'Watch the video'),
      embed: {
        _type: 'embed',
        url: QA_EMBED_URL,
        title: localizedString(locale, 'A sample video'),
      },
    } satisfies TStarterModule<Module_embed>,
    buildQaNewsletterModule(locale),
    {
      _id: QA_DOCUMENT_IDS.POST_FEATURED,
      _type: 'module_postFeatured',
      title: 'QA Featured Posts',
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, 'Featured posts'),
      postSource: POST_SOURCE.PINNED,
      posts: featuredPostIds.map(keyedReference),
      limit: FEATURED_POSTS_LIMIT,
    } satisfies TStarterModule<Module_postFeatured>,
  ];
}
