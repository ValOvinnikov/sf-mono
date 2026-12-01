import { TENANT_PLAN } from '@shinefold/config/constants';

import { isPricingTierLinked } from './is-pricing-tier-linked';

describe(isPricingTierLinked, () => {
  it.each([
    {
      case: 'a tier with a platform plan',
      tier: { platformPlan: TENANT_PLAN.GROWTH },
      expected: true,
    },
    { case: 'a tier with none', tier: {}, expected: false },
  ])('reads $case', ({ tier, expected }) => {
    expect(isPricingTierLinked(tier)).toBe(expected);
  });
});
