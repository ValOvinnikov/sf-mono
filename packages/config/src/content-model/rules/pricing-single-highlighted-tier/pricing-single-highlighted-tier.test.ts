import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import {
  mockLocalizedEntry,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { checkPricingSingleHighlightedTier } from './pricing-single-highlighted-tier';

faker.seed(8368);

const { EN, NL } = LOCALE_ISO_CODES;

const toTier = (language: typeof EN | typeof NL) => ({
  highlightLabel: [mockLocalizedEntry(language, faker.lorem.word())],
});

describe(checkPricingSingleHighlightedTier, () => {
  it.each([
    {
      case: 'two highlighted tiers',
      value: [toTier(EN), toTier(EN)],
      expected: [{}],
    },
    { case: 'one highlighted tier', value: [toTier(EN), {}], expected: [] },
    {
      case: 'highlights only outside the default language',
      value: [toTier(NL), toTier(NL)],
      expected: [],
    },
    { case: 'no tiers', value: undefined, expected: [] },
  ])('reads $case', ({ value, expected }) => {
    expect(checkPricingSingleHighlightedTier(mockRuleScope({ value }))).toEqual(
      expected,
    );
  });

  it('answers from the default language the context gives', () => {
    expect(
      checkPricingSingleHighlightedTier(
        mockRuleScope({
          value: [toTier(NL), toTier(NL)],
          context: mockContentModelContext({ defaultLanguage: NL }),
        }),
      ),
    ).toEqual([{}]);
  });
});
