import { faker } from '@faker-js/faker';
import {
  findMockLocalizedType,
  MOCK_LOCALIZED_DOCUMENT_TYPE,
  MOCK_LOCALIZED_HEADING,
  mockLocalizedDocuments,
} from '@shinefold/config/testing/content-model/localized-document';

import {
  CONTENT_TYPE_KIND,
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

const MOCK_PLAIN_TYPE = contentType({
  name: faker.lorem.word(),
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.string('label')],
});

const documents = mockLocalizedDocuments();

const findMissing = (
  document: Record<string, unknown>,
  language: TLocaleIsoCode = NL,
  type: TDocumentType | TObjectType = MOCK_LOCALIZED_DOCUMENT_TYPE,
) =>
  findMissingLocalizedPaths(document, type, {
    defaultLanguage: EN,
    language,
    findType: findMockLocalizedType,
  });

describe(findMissingLocalizedPaths, () => {
  it('reports nothing when every language has a value', () => {
    expect(findMissing(documents.complete)).toEqual([]);
  });

  it('reports a value only the default language has, in the other language alone', () => {
    expect([
      findMissing(documents.defaultOnly, NL),
      findMissing(documents.defaultOnly, EN),
    ]).toEqual([[[MOCK_LOCALIZED_HEADING]], []]);
  });

  it.each([
    {
      case: 'a value of only spaces',
      document: documents.spacesOnly,
      expected: [[MOCK_LOCALIZED_HEADING]],
    },
    {
      case: 'a value of only non-breaking spaces',
      document: documents.nonBreakingSpacesOnly,
      expected: [[MOCK_LOCALIZED_HEADING]],
    },
    {
      case: 'an empty block list',
      document: documents.emptyBlocks,
      expected: [['body']],
    },
  ])('reports $case as missing', ({ document, expected }) => {
    expect(findMissing(document)).toEqual(expected);
  });

  it.each([
    { case: 'empty', document: documents.emptyDefault },
    { case: 'unset', document: documents.unsetDefault },
  ])('never reports a value $case in the default language', ({ document }) => {
    expect(findMissing(document)).toEqual([]);
  });

  it('reports values inside objects and array members with their full path', () => {
    expect(findMissing(documents.nested)).toEqual([
      ['seo', 'description'],
      ['picture', 'alt'],
      ['items', { _key: documents.itemKey }, MOCK_LOCALIZED_HEADING],
      ['items', 1, MOCK_LOCALIZED_HEADING],
    ]);
  });

  it('reports nothing for a type with no per-language fields', () => {
    expect(findMissing(documents.defaultOnly, NL, MOCK_PLAIN_TYPE)).toEqual([]);
  });
});
