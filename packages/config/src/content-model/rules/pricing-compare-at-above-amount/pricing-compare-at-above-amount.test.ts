import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { checkPricingCompareAtAboveAmount } from './pricing-compare-at-above-amount';

faker.seed(8368);

const MOCK_AMOUNT = faker.number.int({ min: 10, max: 99 });

describe(checkPricingCompareAtAboveAmount, () => {
  it.each([
    {
      case: 'a compare-at amount below the amount',
      value: MOCK_AMOUNT - 1,
      parent: { amount: MOCK_AMOUNT },
      expected: [{}],
    },
    {
      case: 'a compare-at amount equal to the amount',
      value: MOCK_AMOUNT,
      parent: { amount: MOCK_AMOUNT },
      expected: [{}],
    },
    {
      case: 'a compare-at amount above the amount',
      value: MOCK_AMOUNT + 1,
      parent: { amount: MOCK_AMOUNT },
      expected: [],
    },
    {
      case: 'no compare-at amount',
      value: undefined,
      parent: { amount: MOCK_AMOUNT },
      expected: [],
    },
    { case: 'no amount', value: MOCK_AMOUNT, parent: {}, expected: [] },
  ])('reads $case', ({ value, parent, expected }) => {
    expect(
      checkPricingCompareAtAboveAmount(mockRuleScope({ value, parent })),
    ).toEqual(expected);
  });
});
