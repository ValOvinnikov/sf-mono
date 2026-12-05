import { QA_DOCUMENT_ID_PREFIX } from '@shinefold/config/constants';

export const QA_DOCUMENT_IDS = {
  MODULES_LINK: `${QA_DOCUMENT_ID_PREFIX}link.modules`,
  MODULES_PAGE: `${QA_DOCUMENT_ID_PREFIX}page.modules`,
  MODULES_TEMPLATE: `${QA_DOCUMENT_ID_PREFIX}template.modules`,
  MODULES_LIST: `${QA_DOCUMENT_ID_PREFIX}module.modulesList`,
  MODULE_PAGE_PREFIX: `${QA_DOCUMENT_ID_PREFIX}page.module.`,
  MODULE_TEMPLATE_PREFIX: `${QA_DOCUMENT_ID_PREFIX}template.module.`,
  CONTACT_FORM: `${QA_DOCUMENT_ID_PREFIX}module.contactForm`,
  COOKIE_SETTINGS: `${QA_DOCUMENT_ID_PREFIX}module.cookieSettings`,
  EMBED: `${QA_DOCUMENT_ID_PREFIX}module.embed`,
  NEWSLETTER: `${QA_DOCUMENT_ID_PREFIX}module.newsletter`,
  POST_FEATURED: `${QA_DOCUMENT_ID_PREFIX}module.postFeatured`,
  POST_RELATED: `${QA_DOCUMENT_ID_PREFIX}module.postRelated`,
  POST_PREFIX: `${QA_DOCUMENT_ID_PREFIX}post.`,
  TRANSLATION_PREFIX: `${QA_DOCUMENT_ID_PREFIX}translation.`,
  TRANSLATION_GROUP_PREFIX: `${QA_DOCUMENT_ID_PREFIX}translationGroup.`,
  DOCS_DEEP_PAGE_PREFIX: `${QA_DOCUMENT_ID_PREFIX}page.docsDeep`,
} as const;
