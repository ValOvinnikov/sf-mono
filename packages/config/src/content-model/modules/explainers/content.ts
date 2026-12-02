import {
  brandVariantField,
  layoutField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

export const contentModule = contentType({
  name: 'module_content',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    field.localized('body', field.richText({ type: 'articleText' }), {
      rules: [rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED)],
    }),
    layoutField(),
  ],
});
