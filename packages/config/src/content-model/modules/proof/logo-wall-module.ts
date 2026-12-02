import {
  alignmentFields,
  brandVariantField,
  ctaButtonsField,
  displayModeField,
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
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const LOGOS_MAX = 12;

export const logoWallModule = contentType({
  name: 'module_logoWall',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.PROOF,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.array('logos', {
      of: [field.named('logoItem')],
      rules: [rule.required(), rule.min(1), rule.max(LOGOS_MAX)],
    }),
    ctaButtonsField(),
    displayModeField(),
    ...alignmentFields(),
    layoutField(),
  ],
});
