import {
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isPricingTierLinked } from '@shinefold/config/content-model/rules/is-pricing-tier-linked/is-pricing-tier-linked';

export const checkPricingTierPlanIntervalRequired: TRuleCheck = ({
  value,
  parent,
}) => reportWhen(isPricingTierLinked(parent) && !value);
