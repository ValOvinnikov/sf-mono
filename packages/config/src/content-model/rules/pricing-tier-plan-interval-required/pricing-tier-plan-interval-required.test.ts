import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import {
  PLATFORM_PLAN_INTERVAL,
  TENANT_PLAN,
} from '@shinefold/config/constants';

import { checkPricingTierPlanIntervalRequired } from './pricing-tier-plan-interval-required';

const MOCK_LINKED_TIER = { platformPlan: TENANT_PLAN.GROWTH };

describe(checkPricingTierPlanIntervalRequired, () => {
  it.each([
    {
      case: 'a linked tier with no interval',
      parent: MOCK_LINKED_TIER,
      value: undefined,
      expected: [{}],
    },
    {
      case: 'a linked tier with an interval',
      parent: MOCK_LINKED_TIER,
      value: PLATFORM_PLAN_INTERVAL.MONTH,
      expected: [],
    },
    { case: 'a tier with no plan', parent: {}, value: undefined, expected: [] },
  ])('reads $case', ({ parent, value, expected }) => {
    expect(
      checkPricingTierPlanIntervalRequired(mockRuleScope({ parent, value })),
    ).toEqual(expected);
  });
});
