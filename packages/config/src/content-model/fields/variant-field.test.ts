import { faker } from '@faker-js/faker';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { isNotVariant, isVariantDocument } from './variant-field';

faker.seed(8369);

const MOCK_VARIANT = faker.lorem.word();
const MOCK_OTHER_VARIANT = faker.string.alpha(10);

describe(isNotVariant, () => {
  it.each([
    { parentVariant: MOCK_VARIANT, expected: false },
    { parentVariant: MOCK_OTHER_VARIANT, expected: true },
    { parentVariant: undefined, expected: true },
  ])(
    'answers $expected for a parent on $parentVariant',
    ({ parentVariant, expected }) => {
      expect(
        isNotVariant(MOCK_VARIANT)(
          mockFieldScope({ parent: { variant: parentVariant } }),
        ),
      ).toBe(expected);
    },
  );
});

describe(isVariantDocument, () => {
  it.each([
    { documentVariant: MOCK_VARIANT, expected: true },
    { documentVariant: MOCK_OTHER_VARIANT, expected: false },
  ])(
    'answers $expected for a document on $documentVariant',
    ({ documentVariant, expected }) => {
      expect(
        isVariantDocument(MOCK_VARIANT)(
          mockFieldScope({ document: { variant: documentVariant } }),
        ),
      ).toBe(expected);
    },
  );
});
