import { faker } from '@faker-js/faker';
import {
  mockContentKey,
  mockLocalizedEntry,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';
import { mockFindContentType } from '@shinefold/config/testing/content-model/find-content-type';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';

import {
  contentType,
  type TDocumentType,
  type TObjectType,
} from './content-type';
import { field } from './field';
import { findMissingLocalizedPaths } from './missing-localized-paths';

faker.seed(8508);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_DOCUMENT_TYPE_NAME = faker.lorem.word();
const MOCK_ITEM_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Item`;
const MOCK_TEXT_TYPE_NAME = `${MOCK_DOCUMENT_TYPE_NAME}Text`;
const MOCK_ENGLISH_TEXT = faker.lorem.sentence();
const MOCK_DUTCH_TEXT = faker.lorem.sentence();
const MOCK_ITEM_KEY = mockContentKey();
const MOCK_HEADING = 'heading';

const MOCK_ITEM_TYPE = contentType({
  name: MOCK_ITEM_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.localized(MOCK_HEADING, field.string())],
});

const MOCK_DOCUMENT_TYPE = contentType({
  name: MOCK_DOCUMENT_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.localized(MOCK_HEADING, field.string()),
    field.localized('body', field.richText({ type: MOCK_TEXT_TYPE_NAME })),
    field.string('internalNote'),
    field.object('seo', {
      fields: [field.localized('description', field.text())],
    }),
    field.image('picture', {
      fields: [field.localized('alt', field.string())],
    }),
    field.array('items', { of: [field.named(MOCK_ITEM_TYPE_NAME)] }),
  ],
});

const MOCK_PLAIN_TYPE = contentType({
  name: `${MOCK_DOCUMENT_TYPE_NAME}Plain`,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.string('label')],
});

const findMockType = mockFindContentType([MOCK_ITEM_TYPE, MOCK_DOCUMENT_TYPE]);

const findMissing = (
  document: Record<string, unknown>,
  language: TLocaleIsoCode = NL,
  type: TDocumentType | TObjectType = MOCK_DOCUMENT_TYPE,
) =>
  findMissingLocalizedPaths(document, type, {
    defaultLanguage: EN,
    language,
    findType: findMockType,
  });

const mockHeading = (...entries: ReturnType<typeof mockLocalizedEntry>[]) => ({
  [MOCK_HEADING]: entries,
});

describe(findMissingLocalizedPaths, () => {
  it('reports nothing when every language has a value', () => {
    expect(
      findMissing(
        mockHeading(
          mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT),
          mockLocalizedEntry(NL, MOCK_DUTCH_TEXT),
        ),
      ),
    ).toEqual([]);
  });

  it('reports a value only the default language has, in the other language alone', () => {
    const document = mockHeading(mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT));

    expect([findMissing(document, NL), findMissing(document, EN)]).toEqual([
      [[MOCK_HEADING]],
      [],
    ]);
  });

  it.each([
    {
      case: 'a value of only spaces',
      document: mockHeading(
        mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT),
        mockLocalizedEntry(NL, ' '),
      ),
      expected: [[MOCK_HEADING]],
    },
    {
      case: 'an empty block list',
      document: {
        body: [
          mockLocalizedEntry(EN, [mockTextBlock(MOCK_ENGLISH_TEXT)]),
          mockLocalizedEntry(NL, []),
        ],
      },
      expected: [['body']],
    },
  ])('reports $case as missing', ({ document, expected }) => {
    expect(findMissing(document)).toEqual(expected);
  });

  it.each([
    { case: 'empty', document: mockHeading(mockLocalizedEntry(EN, ' ')) },
    { case: 'unset', document: {} },
  ])('never reports a value $case in the default language', ({ document }) => {
    expect(
      findMissing({
        ...document,
        ...mockHeading(mockLocalizedEntry(NL, MOCK_DUTCH_TEXT)),
      }),
    ).toEqual([]);
  });

  it('reports values inside objects and array members with their full path', () => {
    const englishOnly = [mockLocalizedEntry(EN, MOCK_ENGLISH_TEXT)];

    expect(
      findMissing({
        seo: { description: englishOnly },
        picture: { alt: englishOnly },
        items: [
          {
            _type: MOCK_ITEM_TYPE_NAME,
            _key: MOCK_ITEM_KEY,
            heading: englishOnly,
          },
          { _type: MOCK_ITEM_TYPE_NAME, heading: englishOnly },
        ],
      }),
    ).toEqual([
      ['seo', 'description'],
      ['picture', 'alt'],
      ['items', { _key: MOCK_ITEM_KEY }, MOCK_HEADING],
      ['items', 1, MOCK_HEADING],
    ]);
  });

  it('reports nothing for a type with no per-language fields', () => {
    expect(
      findMissing({ label: MOCK_ENGLISH_TEXT }, NL, MOCK_PLAIN_TYPE),
    ).toEqual([]);
  });
});
