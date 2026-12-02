import {
  ctaButtonsField,
  dropdownField,
  footnoteField,
  toOptionSubset,
  filledLocalizedStringField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
  type TContentRuleDescription,
  type TFieldCondition,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isPricingTierLinked } from '@shinefold/config/content-model/rules/is-pricing-tier-linked';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  FIELD_DISPLAY,
  PLATFORM_PLAN_INTERVAL,
  SELLABLE_TENANT_PLANS,
} from '@shinefold/config/constants';

import { pricingPriceType } from './pricing';
import { pricingFeatureType } from './short-text-items';

const NAME_MAX_LENGTH = 40;
const DESCRIPTION_MAX_LENGTH = 160;
const LABEL_MAX_LENGTH = 24;
const PRICES_MAX = 3;
const FEATURES_MAX = 12;

const isParentLinked = ({ parent }: TFieldScope): boolean =>
  isPricingTierLinked(parent);

export const isPlatformPlanHidden = ({ value, context }: TFieldScope) =>
  !context.canLinkPlatformPlans && !value;

const nameField = filledLocalizedStringField('name', {
  maxLength: NAME_MAX_LENGTH,
});

type TLabelFieldOptions = {
  isHidden?: TFieldCondition;
  rules?: readonly TContentRuleDescription[];
};

const labelField = (
  name: string,
  { isHidden, rules = [] }: TLabelFieldOptions = {},
) =>
  field.localized(name, field.string(), {
    isHidden,
    rules: [rule.maxLength(LABEL_MAX_LENGTH), ...rules],
  });

export const pricingTierType = contentType({
  name: 'pricingTier',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: nameField.name },
  fields: [
    nameField,
    field.localized('description', field.string(), {
      rules: [rule.maxLength(DESCRIPTION_MAX_LENGTH)],
    }),
    dropdownField('platformPlan', toOptionSubset(SELLABLE_TENANT_PLANS), {
      isHidden: isPlatformPlanHidden,
    }),
    field.string('platformPlanInterval', {
      options: PLATFORM_PLAN_INTERVAL,
      display: FIELD_DISPLAY.RADIO,
      isHidden: (scope) => !isParentLinked(scope),
      rules: [rule.named(CONTENT_RULE.PRICING_TIER_PLAN_INTERVAL_REQUIRED)],
    }),
    field.array('prices', {
      of: [field.named(pricingPriceType.name)],
      isHidden: isParentLinked,
      rules: [
        rule.max(PRICES_MAX),
        rule.named(CONTENT_RULE.PRICING_PRICE_PERIODS_UNIQUE),
      ],
    }),
    labelField('priceLabel', {
      isHidden: isParentLinked,
      rules: [rule.named(CONTENT_RULE.PRICING_TIER_PRICE_LABEL_REQUIRED)],
    }),
    field.array('features', {
      of: [field.named(pricingFeatureType.name)],
      rules: [rule.max(FEATURES_MAX)],
    }),
    ctaButtonsField(),
    labelField('highlightLabel'),
    footnoteField(),
  ],
});
