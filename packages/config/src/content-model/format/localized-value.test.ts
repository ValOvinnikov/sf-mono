import { faker } from '@faker-js/faker';
import {
  mockLocalizedEntry,
  mockReference,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import {
  getLocalizedValue,
  hasLocalizedValue,
  readLocalizedBlockText,
  readLocalizedString,
  readLocalizedStrings,
} from './localized-value';

faker.seed(8366);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_ENGLISH_TEXT = faker.lorem.sentence();
const MOCK_DUTCH_TEXT = faker.lorem.paragraph();
const MOCK_BLOCK_TEXT = faker.lorem.words();
const MOCK_BLOCKS = [mockTextBlock(MOCK_BLOCK_TEXT)];
const READS_AS_EMPTY = 'reads $case as empty';
const NO_ENTRY_CASE = 'a language with no entry';

describe(getLocalizedValue, () => {
  it.each([
    {
      case: 'a string',
      entries: [
        mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT),
        mockLocalizedEntry(NL, MOCK_DUTCH_TEXT),
      ],
      expected: MOCK_DUTCH_TEXT,
    },
    {
      case: 'rich-text blocks',
      entries: [mockLocalizedEntry(NL, MOCK_BLOCKS)],
      expected: MOCK_BLOCKS,
    },
  ])('reads $case back as stored', ({ entries, expected }) => {
    expect(getLocalizedValue<unknown>(entries, NL)).toEqual(expected);
  });

  it.each([
    {
      case: NO_ENTRY_CASE,
      entries: [mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT)],
    },
    { case: 'a field with no entries', entries: [] },
    { case: 'an unset field', entries: undefined },
    { case: 'a null field', entries: null },
  ])(READS_AS_EMPTY, ({ entries }) => {
    expect(getLocalizedValue(entries, NL)).toBeUndefined();
  });
});

describe(readLocalizedString, () => {
  it('reads the language asked for', () => {
    expect(
      readLocalizedString(
        [
          mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT),
          mockLocalizedEntry(NL, MOCK_DUTCH_TEXT),
        ],
        NL,
      ),
    ).toBe(MOCK_DUTCH_TEXT);
  });

  it.each([
    { case: 'a blank value', value: [mockLocalizedEntry(NL, ' ')] },
    { case: 'a value that is not text', value: [mockLocalizedEntry(NL, 1)] },
    { case: 'a null entry', value: [null] },
    { case: 'a value that is not a list', value: MOCK_DUTCH_TEXT },
  ])(READS_AS_EMPTY, ({ value }) => {
    expect(readLocalizedString(value, NL)).toBeUndefined();
  });
});

describe(readLocalizedStrings, () => {
  it('reads every language with text, skipping blank ones', () => {
    expect(
      readLocalizedStrings([
        mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT),
        mockLocalizedEntry(NL, ' '),
      ]),
    ).toEqual([MOCK_ENGLISH_TEXT]);
  });
});

describe(readLocalizedBlockText, () => {
  it('reads the blocks of the language asked for as plain text', () => {
    expect(
      readLocalizedBlockText([mockLocalizedEntry(NL, MOCK_BLOCKS)], NL),
    ).toBe(MOCK_BLOCK_TEXT);
  });

  it.each([
    {
      case: 'blocks with no words',
      value: [mockLocalizedEntry(NL, [mockTextBlock(' ')])],
    },
    { case: NO_ENTRY_CASE, value: [] },
  ])(READS_AS_EMPTY, ({ value }) => {
    expect(readLocalizedBlockText(value, NL)).toBeUndefined();
  });
});

describe(hasLocalizedValue, () => {
  it.each([
    { case: 'text', value: MOCK_DUTCH_TEXT },
    { case: 'a block list', value: MOCK_BLOCKS },
    { case: 'a set reference', value: mockReference() },
  ])('reads $case as present', ({ value }) => {
    expect(hasLocalizedValue([mockLocalizedEntry(NL, value)], NL)).toBe(true);
  });

  it.each([
    { case: 'only spaces', value: [mockLocalizedEntry(NL, ' ')] },
    { case: 'an empty block list', value: [mockLocalizedEntry(NL, [])] },
    {
      case: 'an unset reference',
      value: [mockLocalizedEntry(NL, { _ref: '' })],
    },
    { case: NO_ENTRY_CASE, value: [mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT)] },
  ])('reads $case as absent', ({ value }) => {
    expect(hasLocalizedValue(value, NL)).toBe(false);
  });
});
