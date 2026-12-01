import {
  cardModuleAppearance,
  ctaButtonsField,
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
  CONTENT_ALIGNMENT,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const QUESTIONS_MIN = 2;
const QUESTIONS_MAX = 20;

export const faqModule = contentType({
  name: 'module_faq',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.array('questions', {
        of: [field.reference({ to: ['block_faq'] })],
        rules: [
          rule.required(),
          rule.unique(),
          rule.min(QUESTIONS_MIN),
          rule.max(QUESTIONS_MAX),
        ],
      }),
      ctaButtonsField(),
    ],
    headingAlignment: {
      allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER],
    },
    layout: layoutField(),
    hasColumns: false,
  }),
});
