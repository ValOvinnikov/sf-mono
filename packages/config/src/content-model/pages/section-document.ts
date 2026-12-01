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
  DOCUMENT_KIND,
  type TLegalPageKind,
} from '@shinefold/config/constants';

type TSectionDocumentOptions = {
  name: string;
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
    documentKind: DOCUMENT_KIND.MANY_PER_LANGUAGE,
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
