import {
  alignmentFields,
  brandVariantField,
  ctaButtonsField,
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
  MODULE_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';

const STATS_MIN = 2;
const STATS_MAX = 6;
const FOOTNOTE_MAX_LENGTH = 160;

export const statsModule = contentType({
  name: 'module_stats',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.PROOF,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.array('stats', {
      of: [field.named('stat')],
      rules: [rule.required(), rule.min(STATS_MIN), rule.max(STATS_MAX)],
    }),
    field.localized('footnote', field.string(), {
      rules: [
        rule.maxLength(FOOTNOTE_MAX_LENGTH, { level: RULE_LEVEL.WARNING }),
      ],
    }),
    ctaButtonsField(),
    ...alignmentFields(),
    wideLayoutField(),
  ],
});
