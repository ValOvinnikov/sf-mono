import { mockContentKey } from '@shinefold/config/testing/content-model/content-value';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { TENANT_PLAN } from '@shinefold/config/constants';

import { hasLinkedPricingTier } from './pricing-linked-tier';

const MOCK_UNLINKED_TIER = { _key: mockContentKey() };
const MOCK_LINKED_TIER = {
  _key: mockContentKey(),
  platformPlan: TENANT_PLAN.GROWTH,
};

describe(hasLinkedPricingTier, () => {
  it.each([
    { case: 'no tiers', tiers: undefined, expected: false },
    {
      case: 'only unlinked tiers',
      tiers: [MOCK_UNLINKED_TIER],
      expected: false,
    },
    {
      case: 'one linked tier',
      tiers: [MOCK_UNLINKED_TIER, MOCK_LINKED_TIER],
      expected: true,
    },
  ])('answers $expected for $case', ({ tiers, expected }) => {
    expect(hasLinkedPricingTier(mockFieldScope({ parent: { tiers } }))).toBe(
      expected,
    );
  });
});
