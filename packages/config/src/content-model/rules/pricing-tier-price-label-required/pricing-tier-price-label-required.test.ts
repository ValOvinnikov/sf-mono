import { faker } from '@faker-js/faker';
import {
  mockLocalizedEntry,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import { LOCALE_ISO_CODES, TENANT_PLAN } from '@shinefold/config/constants';

import { checkPricingTierPriceLabelRequired } from './pricing-tier-price-label-required';

faker.seed(8368);

const MOCK_LABEL = [
  mockLocalizedEntry(LOCALE_ISO_CODES.EN, faker.lorem.words()),
];
const MOCK_PRICES = [{ amount: faker.number.int({ min: 1, max: 99 }) }];

describe(checkPricingTierPriceLabelRequired, () => {
  it.each([
    {
      case: 'a tier with no prices and no label',
      parent: {},
      value: undefined,
      expected: [{}],
    },
    {
      case: 'a tier with no prices and a label',
      parent: {},
      value: MOCK_LABEL,
      expected: [],
    },
    {
      case: 'a tier with prices',
      parent: { prices: MOCK_PRICES },
      value: undefined,
      expected: [],
    },
    {
      case: 'a linked tier',
      parent: { platformPlan: TENANT_PLAN.GROWTH },
      value: undefined,
      expected: [],
    },
  ])('reads $case', ({ parent, value, expected }) => {
    expect(
      checkPricingTierPriceLabelRequired(mockRuleScope({ parent, value })),
    ).toEqual(expected);
  });
});
