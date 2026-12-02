import {
  articleContentField,
  languageField,
  legalPageKindField,
  pageHeadingBlockField,
  seoField,
  slugField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  rule,
  type TContentRuleDescription,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  type TLegalPageKind,
  type TPageType,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

type TSectionDocumentOptions = {
  name: TPageType;
  kinds: readonly TLegalPageKind[];
  slugRules?: readonly TContentRuleDescription[];
};

export const sectionDocument = ({
  name,
  kinds,
  slugRules = [],
}: TSectionDocumentOptions) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: getTranslatedPageKind(name),
    preview: { title: TITLE_FIELD },
    fields: [
      languageField(),
      titleField(),
      ...pageHeadingBlockField(),
      slugField({
        urlPreview: name,
        rules: [
          ...slugRules,
          rule.lookup(CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE),
        ],
      }),
      legalPageKindField(kinds),
      articleContentField(),
      seoField(),
    ],
  });
