import {
  articleContentField,
  languageField,
  pageHeadingBlockField,
  seoField,
  slugField,
  templateField,
  TITLE_FIELD,
  TOPIC_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { templateModulesField } from '@shinefold/config/content-model/templates/template-sections';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

const POST_TAGS_MAX = 6;

const HERO_IMAGE_FIELD = 'heroImage';

const POST_TEMPLATE_TYPE = 'template_post';

export const postPage = contentType({
  name: POST_PAGE_TYPE,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: getTranslatedPageKind(POST_PAGE_TYPE),
  preview: { title: TITLE_FIELD, media: HERO_IMAGE_FIELD },
  fields: [
    languageField(),
    titleField(),
    slugField({
      urlPreview: POST_PAGE_TYPE,
      rules: [rule.lookup(CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE)],
    }),
    ...pageHeadingBlockField(),
    field.named('imageWithAlt', { name: HERO_IMAGE_FIELD }),
    articleContentField(),
    field.boolean('featured'),
    field.reference('author', { to: ['person'], rules: [rule.required()] }),
    field.reference(TOPIC_FIELD, {
      to: ['blog_topic'],
      rules: [rule.required()],
    }),
    field.array('tags', {
      of: [field.reference({ to: ['blog_tag'] })],
      rules: [rule.max(POST_TAGS_MAX), rule.unique()],
    }),
    templateField({ type: POST_TEMPLATE_TYPE, isRequired: false }),
    templateModulesField(POST_TEMPLATE_TYPE),
    field.datetime('publishedAt', { rules: [rule.required()] }),
    field.boolean('sendToSubscribers', { default: true }),
    field.named('postTakeaways'),
    seoField(),
  ],
});
