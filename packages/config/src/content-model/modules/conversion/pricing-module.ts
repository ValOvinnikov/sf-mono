import {
  cardModuleAppearance,
  ctaButtonsField,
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
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

import { hasLinkedPricingTier, TIERS_FIELD } from './pricing-linked-tier';

const TIERS_MAX = 4;
const FOOTNOTE_MAX_LENGTH = 160;

export const pricingModule = contentType({
  name: 'module_pricing',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.CONVERSION,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.array(TIERS_FIELD, {
        of: [field.named('pricingTier')],
        rules: [
          rule.required(),
          rule.min(1),
          rule.max(TIERS_MAX),
          rule.named(CONTENT_RULE.PRICING_SINGLE_HIGHLIGHTED_TIER),
        ],
      }),
      field.localized('footnote', field.string(), {
        rules: [rule.maxLength(FOOTNOTE_MAX_LENGTH)],
      }),
      showToggleField({
        name: 'showPlanComparison',
        default: true,
        isHidden: (scope) => !hasLinkedPricingTier(scope),
      }),
      ctaButtonsField(),
    ],
    hasColumns: false,
  }),
});
