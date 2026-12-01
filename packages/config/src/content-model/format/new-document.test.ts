import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_DISPLAY,
  HERO_VARIANT,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import { contentType } from './content-type';
import { field } from './field';
import { buildNewDocument } from './new-document';

faker.seed(8366);

const MOCK_TYPE_NAME = faker.lorem.word();
const MOCK_ROWS = faker.number.int({ min: 2, max: 9 });

const description = contentType({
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
    field.string('language', {
      default: ({ defaultLanguage }) => defaultLanguage,
    }),
    field.object('layout', {
      fields: [
        field.number('rows', { default: MOCK_ROWS }),
        field.text('note'),
      ],
    }),
    field.object('empty', { fields: [field.text('note')] }),
    field.text('title'),
  ],
});

describe(buildNewDocument, () => {
  it('carries the type and every default its fields declare', () => {
    expect(
      buildNewDocument(
        description,
        mockContentModelContext({ defaultLanguage: LOCALE_ISO_CODES.NL }),
      ),
    ).toEqual({
      _type: MOCK_TYPE_NAME,
      variant: HERO_VARIANT.STACKED,
      isWide: false,
      language: LOCALE_ISO_CODES.NL,
      layout: { rows: MOCK_ROWS },
    });
  });

  it.each([LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.DE])(
    'computes a default from a context whose default language is %s',
    (defaultLanguage) => {
      expect(
        buildNewDocument(
          description,
          mockContentModelContext({ defaultLanguage }),
        ),
      ).toMatchObject({ language: defaultLanguage });
    },
  );
});
