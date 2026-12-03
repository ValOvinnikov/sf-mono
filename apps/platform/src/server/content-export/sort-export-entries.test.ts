import { faker } from '@faker-js/faker';
import {
  MOCK_EXPORT_IMAGE_ID,
  mockExportDocument,
  mockExportImageField,
  mockExportImageReference,
} from '@platform/testing/content-export/fixtures';
import { SANITY_SYSTEM_FIELD } from '@shinefold/config/constants';
import {
  toDraftId,
  VERSION_ID_PREFIX,
} from '@shinefold/utils/sanity-document-id';

import { sortExportEntries } from './sort-export-entries';

faker.seed(8537);

const MOCK_DOCUMENT = mockExportDocument();
const MOCK_UPDATED_AT = faker.date.past().toISOString();

describe(sortExportEntries, () => {
  it('keeps a published document by its id, without Sanity’s system fields', () => {
    const { published } = sortExportEntries([
      {
        ...MOCK_DOCUMENT,
        [SANITY_SYSTEM_FIELD.REV]: faker.string.alphanumeric(22),
        [SANITY_SYSTEM_FIELD.UPDATED_AT]: MOCK_UPDATED_AT,
      },
    ]);

    expect(published).toEqual([MOCK_DOCUMENT]);
  });

  it('makes a drafts. document the draft of its published id', () => {
    const { published, drafts } = sortExportEntries([
      { ...MOCK_DOCUMENT, _id: toDraftId(MOCK_DOCUMENT._id) },
    ]);

    expect({ published, drafts }).toEqual({
      published: [],
      drafts: [MOCK_DOCUMENT],
    });
  });

  it.each([
    [
      'a release version',
      {
        _id: `${VERSION_ID_PREFIX}${faker.string.alphanumeric(8)}.${MOCK_DOCUMENT._id}`,
      },
    ],
    ['a system document', { _id: `_.${faker.string.alphanumeric(8)}` }],
    [
      'an image asset document',
      { _id: MOCK_EXPORT_IMAGE_ID, _type: 'sanity.imageAsset' },
    ],
    ['a release', { _type: 'system.release' }],
  ])('skips and counts %s', (_scenario, overrides) => {
    const sorted = sortExportEntries([{ ...MOCK_DOCUMENT, ...overrides }]);

    expect(sorted).toEqual({ published: [], drafts: [], skipped: 1 });
  });

  it('skips an entry that is not a document', () => {
    expect(sortExportEntries([faker.lorem.word()]).skipped).toBe(1);
  });

  it('turns every exported image back into a reference to its asset id', () => {
    const { published } = sortExportEntries([
      {
        ...MOCK_DOCUMENT,
        image: mockExportImageField(),
        gallery: [{ _key: MOCK_DOCUMENT._id, photo: mockExportImageField() }],
      },
    ]);

    expect(published).toEqual([
      {
        ...MOCK_DOCUMENT,
        image: mockExportImageReference(),
        gallery: [
          { _key: MOCK_DOCUMENT._id, photo: mockExportImageReference() },
        ],
      },
    ]);
  });
});
