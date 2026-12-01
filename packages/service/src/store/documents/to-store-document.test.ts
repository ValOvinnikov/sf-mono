import { faker } from '@faker-js/faker';
import {
  mockStoreDocument,
  mockStoreDocumentRow,
} from '@shinefold/service/testing/store/fixtures';

import { toStoreDocument } from './to-store-document';

faker.seed(8353);

const MOCK_REVISION = 7;
const MOCK_CREATED_AT_ISO = '2026-01-02T03:04:05.000Z';
const MOCK_UPDATED_AT_ISO = '2026-02-03T04:05:06.000Z';
const MOCK_CREATED_AT = new Date(MOCK_CREATED_AT_ISO);
const MOCK_UPDATED_AT = new Date(MOCK_UPDATED_AT_ISO);

describe(toStoreDocument, () => {
  it('adds the system fields Sanity computes from the row columns', () => {
    const published = mockStoreDocument();

    const document = toStoreDocument(
      mockStoreDocumentRow({
        published,
        revision: MOCK_REVISION,
        createdAt: MOCK_CREATED_AT,
        updatedAt: MOCK_UPDATED_AT,
      }),
    );

    expect(document).toEqual({
      ...published,
      _createdAt: MOCK_CREATED_AT_ISO,
      _updatedAt: MOCK_UPDATED_AT_ISO,
      _rev: '7',
    });
  });

  it.each([
    { case: 'a trashed document', row: { deletedAt: MOCK_UPDATED_AT } },
    { case: 'a document with no published copy', row: { published: null } },
  ])('leaves out $case', ({ row }) => {
    expect(toStoreDocument(mockStoreDocumentRow(row))).toBeUndefined();
  });
});
