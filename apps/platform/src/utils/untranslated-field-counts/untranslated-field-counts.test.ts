import {
  mockLinkDocument,
  mockLocalizedValue,
} from '@platform/testing/content-editor/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { untranslatedFieldCounts } from './untranslated-field-counts';

const countsFaker = createMockFaker(8514);
const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_ENGLISH = countsFaker.lorem.words(3);
const MOCK_DUTCH = countsFaker.lorem.words(3);
const MOCK_LANGUAGES = { defaultLanguage: EN, offered: [EN, NL, FR] };

describe(untranslatedFieldCounts, () => {
  it('counts, per other language, the fields only the default language fills', () => {
    const document = mockLinkDocument({
      label: mockLocalizedValue({ [EN]: MOCK_ENGLISH, [NL]: MOCK_DUTCH }),
      url: mockLocalizedValue({ [EN]: MOCK_ENGLISH }),
    });

    expect(untranslatedFieldCounts(document, MOCK_LANGUAGES)).toEqual({
      [NL]: 1,
      [FR]: 2,
    });
  });

  it('counts nothing for a document that is itself one language’s version', () => {
    const document = mockLinkDocument({ language: NL });

    expect(untranslatedFieldCounts(document, MOCK_LANGUAGES)).toEqual({});
  });
});
