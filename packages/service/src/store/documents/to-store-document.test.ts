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
  let published: ReturnType<typeof mockStoreDocument>;

  beforeEach(() => {
    published = mockStoreDocument();
  });

  it('adds the system fields Sanity computes from the row columns', () => {
    const document = toStoreDocument(
      mockStoreDocumentRow({
        published,
        revision: MOCK_REVISION,
        createdAt: MOCK_CREATED_AT,
        updatedAt: MOCK_UPDATED_AT,
      }),
      false,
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
  ])('leaves out $case from a published read', ({ row }) => {
    expect(toStoreDocument(mockStoreDocumentRow(row), false)).toBeUndefined();
  });

  describe('for a draft read', () => {
    it('reads the draft copy of a document that has one', () => {
      const draft = mockStoreDocument();

      expect(toStoreDocument(mockStoreDocumentRow({ draft }), true)).toEqual(
        expect.objectContaining(draft),
      );
    });

    it('reads the published copy of a document with no draft', () => {
      expect(
        toStoreDocument(mockStoreDocumentRow({ published }), true),
      ).toEqual(expect.objectContaining(published));
    });

    it('leaves out a trashed draft', () => {
      expect(
        toStoreDocument(
          mockStoreDocumentRow({
            draft: mockStoreDocument(),
            deletedAt: MOCK_UPDATED_AT,
          }),
          true,
        ),
      ).toBeUndefined();
    });
  });

  it('ignores the draft copy on a published read', () => {
    expect(
      toStoreDocument(
        mockStoreDocumentRow({ draft: mockStoreDocument(), published }),
        false,
      ),
    ).toEqual(expect.objectContaining(published));
  });
});
