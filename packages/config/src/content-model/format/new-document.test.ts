import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFindContentType } from '@shinefold/config/testing/content-model/find-content-type';

import {
  BRAND_TAGLINE_SEPARATORS,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_DISPLAY,
  HERO_VARIANT,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import { contentType } from './content-type';
import { field } from './field';
import {
  buildNewDocument,
  readFieldDefault,
  readStaticFieldDefault,
} from './new-document';

faker.seed(8366);

const MOCK_TYPE_NAME = faker.lorem.word();
const MOCK_TAGLINE_TYPE_NAME = faker.lorem.word();
const MOCK_UNDESCRIBED_TYPE_NAME = faker.lorem.word();
const MOCK_ROWS = faker.number.int({ min: 2, max: 9 });

const MOCK_SWITCH_NAME = 'isShown';
const MOCK_SWITCH_FIELD = field.boolean(MOCK_SWITCH_NAME, { default: true });
const MOCK_LANGUAGE_FIELD = field.string('language', {
  default: ({ defaultLanguage }) => defaultLanguage,
});

const MOCK_TAGLINE_TYPE = contentType({
  name: MOCK_TAGLINE_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.text('text'),
    field.string('separator', {
      options: BRAND_TAGLINE_SEPARATORS,
      display: FIELD_DISPLAY.DROPDOWN,
      default: BRAND_TAGLINE_SEPARATORS.DOT,
    }),
  ],
});

const MOCK_DOCUMENT_TYPE = contentType({
  name: MOCK_TYPE_NAME,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.string('variant', {
      options: HERO_VARIANT,
      display: FIELD_DISPLAY.RADIO,
      default: HERO_VARIANT.STACKED,
    }),
    field.boolean('isWide', { default: false }),
    MOCK_LANGUAGE_FIELD,
    field.object('layout', {
      fields: [
        field.number('rows', { default: MOCK_ROWS }),
        field.text('note'),
      ],
    }),
    field.object('empty', { fields: [field.text('note')] }),
    field.named(MOCK_TAGLINE_TYPE_NAME, { name: 'tagline' }),
    field.named(MOCK_UNDESCRIBED_TYPE_NAME),
    field.text('title'),
  ],
});

const findMockType = mockFindContentType([
  MOCK_TAGLINE_TYPE,
  MOCK_DOCUMENT_TYPE,
]);

describe(buildNewDocument, () => {
  it.each([LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL, LOCALE_ISO_CODES.DE])(
    'carries every default its fields declare for default language %s',
    (defaultLanguage) => {
      expect(
        buildNewDocument(
          MOCK_DOCUMENT_TYPE,
          mockContentModelContext({ defaultLanguage }),
          findMockType,
        ),
      ).toEqual({
        _type: MOCK_TYPE_NAME,
        variant: HERO_VARIANT.STACKED,
        isWide: false,
        language: defaultLanguage,
        layout: { rows: MOCK_ROWS },
        tagline: {
          _type: MOCK_TAGLINE_TYPE_NAME,
          separator: BRAND_TAGLINE_SEPARATORS.DOT,
        },
      });
    },
  );
});

describe(readStaticFieldDefault, () => {
  it('reads a plain default', () => {
    expect(readStaticFieldDefault(MOCK_SWITCH_FIELD)).toBe(true);
  });

  it('reads nothing for a default that depends on context', () => {
    expect(readStaticFieldDefault(MOCK_LANGUAGE_FIELD)).toBeUndefined();
  });

  it('reads nothing for a field with no default', () => {
    expect(
      readStaticFieldDefault(field.boolean(MOCK_SWITCH_NAME)),
    ).toBeUndefined();
  });
});

describe(readFieldDefault, () => {
  it('works a context-dependent default out from the context', () => {
    expect(
      readFieldDefault(
        MOCK_LANGUAGE_FIELD,
        mockContentModelContext({ defaultLanguage: LOCALE_ISO_CODES.NL }),
      ),
    ).toBe(LOCALE_ISO_CODES.NL);
  });

  it('reads a plain default whatever the context', () => {
    expect(readFieldDefault(MOCK_SWITCH_FIELD, mockContentModelContext())).toBe(
      true,
    );
  });
});
