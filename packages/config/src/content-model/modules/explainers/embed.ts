import {
  alignmentFields,
  brandVariantField,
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
  CONTAINER_WIDTH,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

export const embedModule = contentType({
  name: 'module_embed',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.named('embed', { rules: [rule.required()] }),
    ctaButtonsField(),
    ...alignmentFields(),
    layoutField({ default: { containerWidth: CONTAINER_WIDTH.NARROW } }),
  ],
});
