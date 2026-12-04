import {
  MOCK_LOCALIZED_STRING_TYPE,
  mockLocalizedValue,
} from '@platform/testing/content-editor/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { writeLocalizedFieldValue } from './localized-field-value';

const localizedFaker = createMockFaker(8514);
const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_ENGLISH = localizedFaker.lorem.words(3);
const MOCK_DUTCH = localizedFaker.lorem.words(3);
const MOCK_BOTH = mockLocalizedValue({ [EN]: MOCK_ENGLISH, [NL]: MOCK_DUTCH });

describe(writeLocalizedFieldValue, () => {
  it('adds an entry for a language that has none', () => {
    const written = writeLocalizedFieldValue(
      mockLocalizedValue({ [EN]: MOCK_ENGLISH }),
      NL,
      MOCK_LOCALIZED_STRING_TYPE,
      MOCK_DUTCH,
    );

    expect(written).toEqual(MOCK_BOTH);
  });

  it('changes only the written language’s value', () => {
    const written = writeLocalizedFieldValue(
      mockLocalizedValue({ [EN]: MOCK_ENGLISH, [NL]: MOCK_ENGLISH }),
      NL,
      MOCK_LOCALIZED_STRING_TYPE,
      MOCK_DUTCH,
    );

    expect(written).toEqual(MOCK_BOTH);
  });

  it.each([
    { case: 'a cleared text', cleared: undefined },
    { case: 'an emptied rich text', cleared: [] },
  ])('removes the language’s entry for $case', ({ cleared }) => {
    const written = writeLocalizedFieldValue(
      MOCK_BOTH,
      NL,
      MOCK_LOCALIZED_STRING_TYPE,
      cleared,
    );

    expect(written).toEqual(mockLocalizedValue({ [EN]: MOCK_ENGLISH }));
  });

  it('removes the default language’s entry when it is cleared', () => {
    const written = writeLocalizedFieldValue(
      MOCK_BOTH,
      EN,
      MOCK_LOCALIZED_STRING_TYPE,
      undefined,
    );

    expect(written).toEqual(mockLocalizedValue({ [NL]: MOCK_DUTCH }));
  });
});
