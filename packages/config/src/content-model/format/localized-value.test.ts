import { faker } from '@faker-js/faker';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { getLocalizedValue } from './localized-value';

faker.seed(8366);

const MOCK_ENGLISH_TEXT = faker.lorem.sentence();
const MOCK_DUTCH_TEXT = faker.lorem.paragraph();
const MOCK_BLOCKS = [
  {
    _key: faker.string.alphanumeric(12),
    _type: 'block',
    children: [{ _type: 'span', text: faker.lorem.sentence() }],
  },
];

const mockEntry = <TValue>(language: string, value: TValue) => ({
  _key: faker.string.alphanumeric(12),
  language,
  value,
});

describe(getLocalizedValue, () => {
  it.each([
    {
      case: 'a string',
      entries: [
        mockEntry(LOCALE_ISO_CODES.EN, MOCK_ENGLISH_TEXT),
        mockEntry(LOCALE_ISO_CODES.NL, MOCK_DUTCH_TEXT),
      ],
      expected: MOCK_DUTCH_TEXT,
    },
    {
      case: 'a multi-line text',
      entries: [
        mockEntry(
          LOCALE_ISO_CODES.NL,
          `${MOCK_DUTCH_TEXT}\n${MOCK_ENGLISH_TEXT}`,
        ),
      ],
      expected: `${MOCK_DUTCH_TEXT}\n${MOCK_ENGLISH_TEXT}`,
    },
    {
      case: 'rich-text blocks',
      entries: [mockEntry(LOCALE_ISO_CODES.NL, MOCK_BLOCKS)],
      expected: MOCK_BLOCKS,
    },
  ])('reads $case back as stored', ({ entries, expected }) => {
    expect(getLocalizedValue<unknown>(entries, LOCALE_ISO_CODES.NL)).toEqual(
      expected,
    );
  });

  it.each([
    {
      case: 'a language with no entry',
      entries: [mockEntry(LOCALE_ISO_CODES.EN, MOCK_ENGLISH_TEXT)],
    },
    { case: 'an unset field', entries: undefined },
    { case: 'a null field', entries: null },
  ])('reads $case as empty', ({ entries }) => {
    expect(getLocalizedValue(entries, LOCALE_ISO_CODES.NL)).toBeUndefined();
  });
});
