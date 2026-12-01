import {
  readLocalizedString,
  readMembers,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isPricingTierLinked } from '@shinefold/config/content-model/rules/is-pricing-tier-linked/is-pricing-tier-linked';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';

export const checkPricingTierPriceLabelRequired: TRuleCheck = ({
  value,
  parent,
  context: { defaultLanguage },
}) =>
  reportWhen(
    !hasLength(readMembers(parent.prices)) &&
      !isPricingTierLinked(parent) &&
      isUndefined(readLocalizedString(value, defaultLanguage)),
  );
