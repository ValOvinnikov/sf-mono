import {
  cardAlignmentField,
  cardModuleAppearance,
  ctaButtonsField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { values } from 'remeda';

import {
  CONTENT_ALIGNMENT,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const TESTIMONIALS_MAX = 8;

export const testimonialModule = contentType({
  name: 'module_testimonial',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.PROOF,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.array('testimonials', {
        of: [field.reference({ to: ['block_testimonial'] })],
        rules: [
          rule.required(),
          rule.unique(),
          rule.min(1),
          rule.max(TESTIMONIALS_MAX),
        ],
      }),
      ctaButtonsField(),
    ],
    displayMode: true,
    headingAlignment: { allow: values(CONTENT_ALIGNMENT) },
    afterHeadingAlignment: [
      cardAlignmentField({
        default: CONTENT_ALIGNMENT.LEFT,
        isRequired: false,
      }),
    ],
  }),
});
