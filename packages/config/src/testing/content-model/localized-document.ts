import { faker } from '@faker-js/faker';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { contentType, field } from '@shinefold/config/content-model';

import {
  mockContentKey,
  mockLocalizedEntry,
  mockTextBlock,
} from './content-value';
import { mockFindContentType } from './find-content-type';

const { EN, NL } = LOCALE_ISO_CODES;

export const MOCK_LOCALIZED_HEADING = 'heading';
const MOCK_LOCALIZED_DOCUMENT_TYPE_NAME = 'localizedDocument';
const MOCK_LOCALIZED_ITEM_TYPE_NAME = `${MOCK_LOCALIZED_DOCUMENT_TYPE_NAME}Item`;

const MOCK_LOCALIZED_ITEM_TYPE = contentType({
  name: MOCK_LOCALIZED_ITEM_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.localized(MOCK_LOCALIZED_HEADING, field.string())],
});

export const MOCK_LOCALIZED_DOCUMENT_TYPE = contentType({
  name: MOCK_LOCALIZED_DOCUMENT_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.localized(MOCK_LOCALIZED_HEADING, field.string()),
    field.localized(
      'body',
      field.richText({ type: `${MOCK_LOCALIZED_DOCUMENT_TYPE_NAME}Text` }),
    ),
    field.string('internalNote'),
    field.object('seo', {
      fields: [field.localized('description', field.text())],
    }),
    field.image('picture', {
      fields: [field.localized('alt', field.string())],
    }),
    field.array('items', { of: [field.named(MOCK_LOCALIZED_ITEM_TYPE_NAME)] }),
  ],
});

export const findMockLocalizedType = mockFindContentType([
  MOCK_LOCALIZED_ITEM_TYPE,
  MOCK_LOCALIZED_DOCUMENT_TYPE,
]);

const mockHeading = (...entries: ReturnType<typeof mockLocalizedEntry>[]) => ({
  [MOCK_LOCALIZED_HEADING]: entries,
});

export const mockLocalizedDocuments = () => {
  const englishText = faker.lorem.sentence();
  const dutchText = faker.lorem.sentence();
  const itemKey = mockContentKey();
  const englishOnly = () => [mockLocalizedEntry(EN, englishText)];

  return {
    itemKey,
    complete: mockHeading(
      mockLocalizedEntry(EN, englishText),
      mockLocalizedEntry(NL, dutchText),
    ),
    defaultOnly: mockHeading(...englishOnly()),
    spacesOnly: mockHeading(
      mockLocalizedEntry(EN, englishText),
      mockLocalizedEntry(NL, ' '),
    ),
    nonBreakingSpacesOnly: mockHeading(
      mockLocalizedEntry(EN, englishText),
      mockLocalizedEntry(NL, '\u00a0\ufeff'),
    ),
    emptyBlocks: {
      body: [
        mockLocalizedEntry(EN, [mockTextBlock(englishText)]),
        mockLocalizedEntry(NL, []),
      ],
    },
    emptyDefault: mockHeading(
      mockLocalizedEntry(EN, ' '),
      mockLocalizedEntry(NL, dutchText),
    ),
    unsetDefault: mockHeading(mockLocalizedEntry(NL, dutchText)),
    nested: {
      seo: { description: englishOnly() },
      picture: { alt: englishOnly() },
      items: [
        {
          _type: MOCK_LOCALIZED_ITEM_TYPE_NAME,
          _key: itemKey,
          [MOCK_LOCALIZED_HEADING]: englishOnly(),
        },
        {
          _type: MOCK_LOCALIZED_ITEM_TYPE_NAME,
          [MOCK_LOCALIZED_HEADING]: englishOnly(),
        },
      ],
    },
    unlocalized: { internalNote: englishText },
  };
};
