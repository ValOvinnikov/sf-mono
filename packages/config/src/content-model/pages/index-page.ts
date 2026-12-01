import {
  languageField,
  pageHeadingBlockField,
  seoField,
  templateField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  rule,
  type TLookupRule,
  type TNamedField,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
} from '@shinefold/config/constants';

type TIndexPageOptions = {
  name: string;
  templateType: string;
  rules?: readonly TLookupRule[];
  fields?: readonly TNamedField[];
};

export const indexPage = ({
  name,
  templateType,
  rules = [],
  fields = [],
}: TIndexPageOptions) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: DOCUMENT_KIND.ONE_PER_LANGUAGE,
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE), ...rules],
    preview: { title: TITLE_FIELD },
    fields: [
      languageField(),
      titleField(),
      ...pageHeadingBlockField(),
      templateField({ type: templateType }),
      seoField(),
      ...fields,
    ],
  });
