import {
  cardAlignmentField,
  cardModuleAppearance,
  ctaButtonsField,
  imageShapeField,
  moduleHeadingBlockField,
  showToggleField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CARD_IMAGE_SHAPE,
  CONTENT_ALIGNMENT,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const MEMBERS_MAX = 12;

export const teamModule = contentType({
  name: 'module_team',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.PROOF,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.array('members', {
        of: [field.reference({ to: ['person'] })],
        rules: [
          rule.required(),
          rule.min(1),
          rule.max(MEMBERS_MAX),
          rule.unique(),
        ],
      }),
      showToggleField({ name: 'showBios', default: false }),
      showToggleField({ name: 'showSocialLinks', default: true }),
      ctaButtonsField(),
    ],
    beforeDisplayMode: [
      imageShapeField({
        values: [CARD_IMAGE_SHAPE.CIRCLE, CARD_IMAGE_SHAPE.SQUARE],
        default: CARD_IMAGE_SHAPE.CIRCLE,
      }),
    ],
    displayMode: true,
    afterHeadingAlignment: [
      cardAlignmentField({ default: CONTENT_ALIGNMENT.CENTER }),
    ],
  }),
});
