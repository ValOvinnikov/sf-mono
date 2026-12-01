import {
  articleContentField,
  languageField,
  pageHeadingBlockField,
  seoField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import { contentType, rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
} from '@shinefold/config/constants';

export const cookieStatementPage = contentType({
  name: 'page_cookieStatement',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.ONE_PER_LANGUAGE,
  rules: [rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE)],
  preview: { title: TITLE_FIELD },
  fields: [
    languageField(),
    titleField(),
    ...pageHeadingBlockField(),
    articleContentField(),
    seoField(),
  ],
});
