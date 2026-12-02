import {
  readMembers,
  readObject,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isPricingTierLinked } from '@shinefold/config/content-model/rules/is-pricing-tier-linked';

export const TIERS_FIELD = 'tiers';

export const hasLinkedPricingTier = ({ parent }: TFieldScope): boolean =>
  readMembers(parent[TIERS_FIELD]).some((tier) =>
    isPricingTierLinked(readObject(tier)),
  );
