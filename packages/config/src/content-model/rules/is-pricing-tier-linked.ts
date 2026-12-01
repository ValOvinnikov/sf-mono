import type { TContentValue } from '@shinefold/config/content-model/format';

export const isPricingTierLinked = ({ platformPlan }: TContentValue): boolean =>
  Boolean(platformPlan);
