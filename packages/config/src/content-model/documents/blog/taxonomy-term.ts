import { TITLE_FIELD } from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
} from '@shinefold/config/constants';

const TITLE_MAX_LENGTH = 60;
const DESCRIPTION_MAX_LENGTH = 300;

const taxonomyTermType = <const TName extends string>(name: TName) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: DOCUMENT_KIND.SHARED,
    preview: { title: TITLE_FIELD },
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.TERM_HAS_PAGE)],
    fields: [
      field.localized(TITLE_FIELD, field.string(), {
        rules: [
          rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
          rule.maxLength(TITLE_MAX_LENGTH),
        ],
      }),
      field.localized('description', field.text(), {
        rules: [rule.maxLength(DESCRIPTION_MAX_LENGTH)],
      }),
    ],
  });

export const topicType = taxonomyTermType('blog_topic');

export const tagType = taxonomyTermType('blog_tag');
