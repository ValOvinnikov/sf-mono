import { mockLocalizedValue } from '@platform/testing/content-editor/fixtures';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { localizedFieldNotes } from './localized-field-notes';

const notesFaker = createMockFaker(8514);
const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_ENGLISH = notesFaker.lorem.words(3);
const MOCK_DUTCH = notesFaker.lorem.words(3);
const MOCK_LONG_ENGLISH = notesFaker.string.alpha(200);
const MOCK_OFFERED = [EN, NL, FR];
const MOCK_ENGLISH_ONLY = mockLocalizedValue({ [EN]: MOCK_ENGLISH });
const MOCK_ENGLISH_AND_DUTCH = mockLocalizedValue({
  [EN]: MOCK_ENGLISH,
  [NL]: MOCK_DUTCH,
});

const notesIn = (
  value: unknown,
  language: TLocaleIsoCode = EN,
  offered: readonly TLocaleIsoCode[] = MOCK_OFFERED,
) => localizedFieldNotes(value, { language, defaultLanguage: EN, offered });

describe(localizedFieldNotes, () => {
  it('lists every other offered language missing a value the default language has', () => {
    expect(notesIn(MOCK_ENGLISH_AND_DUTCH)).toEqual({
      missingIn: [FR],
      fallbackText: undefined,
    });
  });

  it('counts a value of only spaces as missing', () => {
    const value = mockLocalizedValue({ [EN]: MOCK_ENGLISH, [NL]: ' ' });

    expect(notesIn(value).missingIn).toEqual([NL, FR]);
  });

  it('shows another language the default language’s text it falls back to', () => {
    expect(notesIn(MOCK_ENGLISH_ONLY, NL)).toEqual({
      missingIn: [],
      fallbackText: MOCK_ENGLISH,
    });
  });

  it('cuts a long fallback text to 120 characters', () => {
    const value = mockLocalizedValue({ [EN]: MOCK_LONG_ENGLISH });

    expect(notesIn(value, NL).fallbackText).toBe(
      `${MOCK_LONG_ENGLISH.slice(0, 120)}…`,
    );
  });

  it('falls back to a rich text’s plain text', () => {
    const value = mockLocalizedValue({
      [EN]: [mockTextBlock({ text: MOCK_ENGLISH })],
    });

    expect(notesIn(value, NL).fallbackText).toBe(MOCK_ENGLISH);
  });

  it('says nothing about a language that has its own value', () => {
    expect(notesIn(MOCK_ENGLISH_AND_DUTCH, NL)).toEqual({
      missingIn: [],
      fallbackText: undefined,
    });
  });

  it.each([
    {
      case: 'a value empty in every language',
      value: undefined,
      offered: MOCK_OFFERED,
    },
    {
      case: 'a site with one language',
      value: MOCK_ENGLISH_ONLY,
      offered: [EN],
    },
  ])('says nothing for $case', ({ value, offered }) => {
    expect([notesIn(value, EN, offered), notesIn(value, NL, offered)]).toEqual([
      { missingIn: [], fallbackText: undefined },
      { missingIn: [], fallbackText: undefined },
    ]);
  });
});
