import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';

import { contentDraftMatchesPublished } from './content-draft-matches-published';

vi.mock('@shinefold/db/client');

const { tenant, storeAtRevision } = useContentEditorTestDb();
const published = buildTestContentDocument();
const edited = buildTestContentDocument();

describe(contentDraftMatchesPublished, () => {
  it.each([
    {
      case: 'a draft equal to the published copy',
      copies: { draft: { ...published }, published },
      expected: true,
    },
    {
      case: 'a draft that differs',
      copies: { draft: edited, published },
      expected: false,
    },
    { case: 'no draft', copies: { draft: null, published }, expected: false },
    {
      case: 'a document never published',
      copies: { draft: published, published: null },
      expected: false,
    },
    {
      case: 'a document in the trash',
      copies: {
        draft: { ...published },
        published,
        deletedAt: MOCK_DELETED_AT,
      },
      expected: false,
    },
  ])('answers $expected for $case', async ({ copies, expected }) => {
    await storeAtRevision(copies);

    expect(
      await contentDraftMatchesPublished(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).toBe(expected);
  });
});
