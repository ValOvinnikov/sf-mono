import { faker } from '@faker-js/faker';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { HERO_VARIANT } from '@shinefold/config/constants';

import { isImageSetForVariants } from './variant-image-field';

faker.seed(8369);

const MOCK_IMAGE = { asset: { _ref: faker.string.uuid() } };
const MOCK_VARIANTS_NEEDING_IMAGE = [HERO_VARIANT.SPLIT, HERO_VARIANT.BANNER];

describe(isImageSetForVariants, () => {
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
        isImageSetForVariants(MOCK_VARIANTS_NEEDING_IMAGE)(
          mockFieldScope({ parent: { variant }, value }),
        ),
      ).toBe(expected);
    },
  );
});
