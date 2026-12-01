import { faker } from '@faker-js/faker';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { isNotVariant, isVariantDocument } from './variant-field';

faker.seed(8369);

const VARIANT = faker.lorem.word();
const OTHER_VARIANT = faker.string.alpha(10);

describe(isNotVariant, () => {
  it.each([
    { parentVariant: VARIANT, expected: false },
    { parentVariant: OTHER_VARIANT, expected: true },
    { parentVariant: undefined, expected: true },
  ])(
    'answers $expected for a parent on $parentVariant',
    ({ parentVariant, expected }) => {
      expect(
        isNotVariant(VARIANT)(
          mockFieldScope({ parent: { variant: parentVariant } }),
        ),
      ).toBe(expected);
    },
  );
});

describe(isVariantDocument, () => {
  it.each([
    { documentVariant: VARIANT, expected: true },
    { documentVariant: OTHER_VARIANT, expected: false },
  ])(
    'answers $expected for a document on $documentVariant',
    ({ documentVariant, expected }) => {
      expect(
        isVariantDocument(VARIANT)(
          mockFieldScope({ document: { variant: documentVariant } }),
        ),
      ).toBe(expected);
    },
  );
});
