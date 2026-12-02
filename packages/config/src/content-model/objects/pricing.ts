import { dropdownField } from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  PRICE_PERIOD,
} from '@shinefold/config/constants';

const PRICE_DECIMALS = 2;

const amountField = field.number('amount', {
  rules: [rule.required(), rule.min(0), rule.precision(PRICE_DECIMALS)],
});

export const pricingPriceType = contentType({
  name: 'pricingPrice',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: amountField.name },
  fields: [
    dropdownField('period', PRICE_PERIOD, { rules: [rule.required()] }),
    amountField,
    field.number('compareAtAmount', {
      rules: [
        rule.precision(PRICE_DECIMALS),
        rule.named(CONTENT_RULE.PRICING_COMPARE_AT_ABOVE_AMOUNT),
      ],
    }),
    field.boolean('isStartingAt', { default: false }),
  ],
});
