import {
  readMembers,
  readObject,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';

export const checkPricingPricePeriodsUnique: TRuleCheck = ({ value }) => {
  const periods = readMembers(value)
    .map((price) => readObject(price).period)
    .filter(Boolean);

  return reportWhen(new Set(periods).size !== periods.length);
};
