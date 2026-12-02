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
  type TTypeRule,
  type TNamedField,
} from '@shinefold/config/content-model/format';
import {
  templateModulesField,
  type TTemplateType,
} from '@shinefold/config/content-model/templates/template-sections';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  type TPageType,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

type TIndexPageOptions = {
  name: TPageType;
  templateType: TTemplateType;
  rules?: readonly TTypeRule[];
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
    documentKind: getTranslatedPageKind(name),
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE), ...rules],
    preview: { title: TITLE_FIELD },
    fields: [
      languageField(),
      titleField(),
      ...pageHeadingBlockField(),
      templateField({ type: templateType }),
      templateModulesField(templateType),
      seoField(),
      ...fields,
    ],
  });
