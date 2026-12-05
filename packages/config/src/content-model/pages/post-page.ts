import {
  aiSuggestedFieldsField,
  articleContentField,
  HERO_IMAGE_FIELD,
  languageField,
  pageHeadingBlockField,
  POST_FEATURED_FIELD,
  POST_PUBLISHED_AT_FIELD,
  POST_SEND_TO_SUBSCRIBERS_FIELD,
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
  POST_TAGS_MAX,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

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
    field.boolean(POST_FEATURED_FIELD),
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
    field.datetime(POST_PUBLISHED_AT_FIELD, { rules: [rule.required()] }),
    field.boolean(POST_SEND_TO_SUBSCRIBERS_FIELD, { default: true }),
    field.named('postTakeaways'),
    seoField(),
    aiSuggestedFieldsField(),
  ],
});
