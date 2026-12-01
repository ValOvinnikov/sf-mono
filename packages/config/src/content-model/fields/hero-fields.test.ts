import { faker } from '@faker-js/faker';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { HERO_VARIANT } from '@shinefold/config/constants';

import { isHeroImageSetForVariant } from './hero-fields';

faker.seed(8369);

const MOCK_IMAGE = { asset: { _ref: faker.string.uuid() } };

describe(isHeroImageSetForVariant, () => {
  it.each([
    { variant: HERO_VARIANT.SPLIT, value: undefined, expected: false },
    { variant: HERO_VARIANT.BANNER, value: {}, expected: false },
    { variant: HERO_VARIANT.STACKED, value: undefined, expected: true },
    { variant: undefined, value: undefined, expected: true },
    { variant: HERO_VARIANT.SPLIT, value: MOCK_IMAGE, expected: true },
    { variant: HERO_VARIANT.BANNER, value: MOCK_IMAGE, expected: true },
  ])(
    'answers $expected for $variant with image $value',
    ({ variant, value, expected }) => {
      expect(
        isHeroImageSetForVariant(
          mockFieldScope({ parent: { variant }, value }),
        ),
      ).toBe(expected);
    },
  );
});
