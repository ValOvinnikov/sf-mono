import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_GROUP,
} from '@shinefold/config/constants';
import { contentType, field } from '@shinefold/config/content-model';

import { contentDocumentCards } from './content-document-cards';

const MOCK_SEO_FIELDSET = 'seo';

const MOCK_TYPE = contentType({
  name: 'mock_document',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  groups: [FIELD_GROUP.CONTENT, FIELD_GROUP.APPEARANCE],
  fieldsets: [{ name: MOCK_SEO_FIELDSET, isCollapsed: true }],
  fields: [
    field.string('heading'),
    field.string('metaTitle', { fieldset: MOCK_SEO_FIELDSET }),
    field.string('summary'),
    field.boolean('isWide', { group: FIELD_GROUP.APPEARANCE }),
  ],
});

describe(contentDocumentCards, () => {
  it('keeps each card in the order its first field appears', () => {
    expect(
      contentDocumentCards(MOCK_TYPE, FIELD_GROUP.CONTENT).map(
        ({ fieldset, fieldNames }) => [fieldset?.name, fieldNames],
      ),
    ).toEqual([
      [undefined, ['heading', 'summary']],
      [MOCK_SEO_FIELDSET, ['metaTitle']],
    ]);
  });

  it('holds only the chosen group’s fields', () => {
    expect(
      contentDocumentCards(MOCK_TYPE, FIELD_GROUP.APPEARANCE).flatMap(
        ({ fieldNames }) => fieldNames,
      ),
    ).toEqual(['isWide']);
  });
});
