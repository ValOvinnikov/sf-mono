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
      draft: { ...published },
      expected: true,
    },
    { case: 'a draft that differs', draft: edited, expected: false },
    { case: 'no draft', draft: null, expected: false },
  ])('answers $expected for $case', async ({ draft, expected }) => {
    await storeAtRevision({ draft, published });

    expect(
      await contentDraftMatchesPublished(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).toBe(expected);
  });

  it('answers false for a document never published', async () => {
    await storeAtRevision({ draft: published, published: null });

    expect(
      await contentDraftMatchesPublished(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).toBe(false);
  });

  it('answers false for a document in the trash', async () => {
    await storeAtRevision({
      draft: { ...published },
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    expect(
      await contentDraftMatchesPublished(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).toBe(false);
  });
});
