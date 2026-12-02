import {
  alignmentFields,
  brandVariantField,
  ctaButtonsField,
  mediaOrderField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
  wideLayoutField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MEDIA_ORDER,
  MODULE_KIND,
} from '@shinefold/config/constants';

const HIGHLIGHTS_MIN = 2;
const HIGHLIGHTS_MAX = 6;

export const featureHighlightsModule = contentType({
  name: 'module_featureHighlights',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.array('highlights', {
      of: [field.named('featureHighlight')],
      rules: [
        rule.required(),
        rule.min(HIGHLIGHTS_MIN),
        rule.max(HIGHLIGHTS_MAX),
      ],
    }),
    ctaButtonsField(),
    mediaOrderField({
      name: 'mediaOrder',
      default: MEDIA_ORDER.FIRST,
      isRequired: true,
    }),
    ...alignmentFields(),
    wideLayoutField(),
  ],
});
