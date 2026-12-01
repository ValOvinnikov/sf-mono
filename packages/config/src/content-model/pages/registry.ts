import { TAG_FIELD, TOPIC_FIELD } from '@shinefold/config/content-model/fields';
import {
  type TContentType,
  rule,
} from '@shinefold/config/content-model/format';

import {
  LEGAL_DOCUMENT_KINDS,
  PRIVACY_DOCUMENT_KINDS,
  CONTENT_RULE,
} from '@shinefold/config/constants';

import { cookieStatementPage } from './cookie-statement-page';
import { indexPage } from './index-page';
import { landingPage } from './landing-page';
import { postPage } from './post-page';
import { sectionDocument } from './section-document';
import { taxonomyIndexPage } from './taxonomy-index-page';
import { taxonomyPage } from './taxonomy-page';

export const pageContentTypes: readonly TContentType[] = [
  indexPage({ name: 'page_home', templateType: 'template_home' }),
  landingPage,
  postPage,
  indexPage({ name: 'page_postIndex', templateType: 'template_postIndex' }),
  taxonomyPage({
    name: 'page_topic',
    termField: TOPIC_FIELD,
    termType: 'blog_topic',
    templateType: 'template_topic',
  }),
  taxonomyIndexPage({
    name: 'page_topicIndex',
    templateType: 'template_topicIndex',
  }),
  taxonomyPage({
    name: 'page_tag',
    termField: TAG_FIELD,
    termType: 'blog_tag',
    templateType: 'template_tag',
  }),
  taxonomyIndexPage({
    name: 'page_tagIndex',
    templateType: 'template_tagIndex',
  }),
  indexPage({
    name: 'page_privacyIndex',
    templateType: 'template_privacyIndex',
  }),
  sectionDocument({
    name: 'page_privacyDocument',
    kinds: PRIVACY_DOCUMENT_KINDS,
  }),
  indexPage({ name: 'page_legalIndex', templateType: 'template_legalIndex' }),
  sectionDocument({
    name: 'page_legalDocument',
    kinds: LEGAL_DOCUMENT_KINDS,
    slugRules: [rule.named(CONTENT_RULE.LEGAL_DOCUMENT_SLUG)],
  }),
  cookieStatementPage,
];
