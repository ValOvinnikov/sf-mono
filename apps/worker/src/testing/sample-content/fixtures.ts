import type { SanityDocument } from '@sanity/client';
import type { TContentDocumentCopies } from '@shinefold/db/queries/content-documents';
import { createMockFaker } from '@worker/testing/mock-faker';
import {
  fromSanityDocument,
  type TSampleDocument,
} from '@worker/utils/sample-content/sample-document';

const mockFaker = createMockFaker(4971);

const MOCK_SEEDED_AT = mockFaker.date.past().toISOString();
const MOCK_EDITED_AT = mockFaker.date.recent().toISOString();
export function mockRevision(): string {
  return mockFaker.string.alphanumeric(22);
}

export const MOCK_REVISION = mockRevision();
export const MOCK_OWNER_DOCUMENT_ID = mockFaker.string.uuid();
export const MOCK_SITE_NAME = mockFaker.company.name();

export function mockReference(id: string) {
  return { _type: 'reference', _ref: id };
}

export function mockKeyedReference(id: string) {
  return { _key: id, ...mockReference(id) };
}

export function mockSanityDocument(
  _id: string,
  fields: Record<string, unknown> = {},
  { isEdited = false, revision = MOCK_REVISION } = {},
): SanityDocument {
  return {
    _id,
    _type: mockFaker.lorem.word(),
    _rev: revision,
    _createdAt: MOCK_SEEDED_AT,
    _updatedAt: isEdited ? MOCK_EDITED_AT : MOCK_SEEDED_AT,
    ...fields,
  };
}

export const MOCK_SAMPLE_TYPE = mockFaker.lorem.word();

export function mockSampleDocument(
  id: string,
  fields: Record<string, unknown> = {},
): TSampleDocument<string> {
  return fromSanityDocument(
    mockSanityDocument(id, { _type: MOCK_SAMPLE_TYPE, ...fields }),
  );
}

export const MOCK_CONTENT_REVISION = mockFaker.number.int({ min: 2, max: 99 });

export function mockContentDocumentCopies(
  id: string,
  fields: Record<string, unknown> = {},
  { draft }: { draft?: Record<string, unknown> } = {},
): TContentDocumentCopies {
  return {
    id,
    revision: MOCK_CONTENT_REVISION,
    published: { _id: id, _type: MOCK_SAMPLE_TYPE, ...fields },
    draft: draft && { _id: id, _type: MOCK_SAMPLE_TYPE, ...draft },
  };
}
