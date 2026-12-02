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
  type TPageType,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

const COOKIE_STATEMENT_TYPE = 'page_cookieStatement' satisfies TPageType;

export const cookieStatementPage = contentType({
  name: COOKIE_STATEMENT_TYPE,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: getTranslatedPageKind(COOKIE_STATEMENT_TYPE),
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
