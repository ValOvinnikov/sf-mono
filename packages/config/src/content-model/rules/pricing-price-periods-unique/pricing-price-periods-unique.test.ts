import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { PRICE_PERIOD } from '@shinefold/config/constants';

import { checkPricingPricePeriodsUnique } from './pricing-price-periods-unique';

faker.seed(8368);

const { MONTH, YEAR } = PRICE_PERIOD;

describe(checkPricingPricePeriodsUnique, () => {
  it.each([
    { case: 'a period used twice', periods: [MONTH, MONTH], expected: [{}] },
    { case: 'distinct periods', periods: [MONTH, YEAR], expected: [] },
    {
      case: 'prices with no period',
      periods: [undefined, undefined],
      expected: [],
    },
  ])('reads $case', ({ periods, expected }) => {
    expect(
      checkPricingPricePeriodsUnique(
        mockRuleScope({ value: periods.map((period) => ({ period })) }),
      ),
    ).toEqual(expected);
  });
});
