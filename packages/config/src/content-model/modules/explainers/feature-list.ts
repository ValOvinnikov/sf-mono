import {
  cardAlignmentField,
  cardModuleAppearance,
  ctaButtonsField,
  imageShapeField,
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
  CARD_IMAGE_SHAPE,
  CONTENT_ALIGNMENT,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const FEATURES_MIN = 2;
const FEATURES_MAX = 8;

export const featureListModule = contentType({
  name: 'module_featureList',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.array('features', {
        of: [field.reference({ to: ['block_feature'] })],
        rules: [
          rule.required(),
          rule.unique(),
          rule.min(FEATURES_MIN),
          rule.max(FEATURES_MAX),
        ],
      }),
      ctaButtonsField(),
    ],
    beforeDisplayMode: [
      imageShapeField({
        values: [
          CARD_IMAGE_SHAPE.WIDE,
          CARD_IMAGE_SHAPE.SQUARE,
          CARD_IMAGE_SHAPE.CIRCLE,
          CARD_IMAGE_SHAPE.ICON,
        ],
        default: CARD_IMAGE_SHAPE.WIDE,
      }),
    ],
    displayMode: true,
    headingAlignment: {
      allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER],
    },
    afterHeadingAlignment: [
      cardAlignmentField({ default: CONTENT_ALIGNMENT.LEFT }),
    ],
  }),
});
