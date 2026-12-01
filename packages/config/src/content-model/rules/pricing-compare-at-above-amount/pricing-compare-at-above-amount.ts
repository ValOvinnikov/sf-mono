import {
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isNumber } from 'remeda';

export const checkPricingCompareAtAboveAmount: TRuleCheck = ({
  value,
  parent: { amount },
}) => reportWhen(isNumber(value) && isNumber(amount) && value <= amount);
