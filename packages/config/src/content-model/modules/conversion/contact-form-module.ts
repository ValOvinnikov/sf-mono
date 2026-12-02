import {
  alignmentFields,
  brandVariantField,
  layoutField,
  moduleHeadingBlockField,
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

const SUCCESS_MESSAGE_MAX_LENGTH = 160;

export const contactFormModule = contentType({
  name: 'module_contactForm',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.CONVERSION,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.localized('successMessage', field.string(), {
      rules: [
        rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
        rule.maxLength(SUCCESS_MESSAGE_MAX_LENGTH),
      ],
    }),
    field.localized('privacyNote', field.richText({ type: 'paragraphText' })),
    ...alignmentFields(),
    layoutField(),
  ],
});
