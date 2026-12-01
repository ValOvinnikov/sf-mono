import {
  readMembers,
  readObject,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isPricingTierLinked } from '@shinefold/config/content-model/rules/is-pricing-tier-linked';

export const hasLinkedPricingTier = ({ parent }: TFieldScope): boolean =>
  readMembers(parent['tiers']).some((tier) =>
    isPricingTierLinked(readObject(tier)),
  );
