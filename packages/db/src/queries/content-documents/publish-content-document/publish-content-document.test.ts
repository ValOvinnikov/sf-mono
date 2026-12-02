import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import { MOCK_USER_NAME } from '@shinefold/db/testing/fixtures';
import { errorResult, okResult } from '@shinefold/utils';

import { publishContentDocument } from './publish-content-document';

vi.mock('@shinefold/db/client');

const { tenant, editor, readStored, storeAtRevision } =
  useContentEditorTestDb();

function publish(revision: number) {
  return publishContentDocument(
    tenant().id,
    MOCK_CONTENT_DOCUMENT_ID,
    revision,
    editor().id,
  );
}

describe(publishContentDocument, () => {
  const draft = buildTestContentDocument();

  it('returns the published document', async () => {
    const revision = await storeAtRevision({ draft });

    const result = await publish(revision);

    expect(result).toEqual(
      okResult({
        id: MOCK_CONTENT_DOCUMENT_ID,
        revision: revision + 1,
        before: undefined,
        after: draft,
      }),
    );
  });

  it('returns the last save at an older revision', async () => {
    const revision = await storeAtRevision({ draft, updatedBy: editor().id });
    const stored = await readStored();

    const result = await publish(revision - 1);

    expect(result).toEqual(
      errorResult({
        revision,
        updatedAt: stored?.updatedAt,
        updatedByName: MOCK_USER_NAME,
      }),
    );
  });

  it.each<[string, Parameters<typeof storeAtRevision>[0]]>([
    ['with no draft', { published: buildTestContentDocument() }],
    ['in the trash', { draft, deletedAt: MOCK_DELETED_AT }],
  ])('returns no last save for a document %s', async (_case, copies) => {
    const revision = await storeAtRevision(copies);

    const result = await publish(revision);

    expect(result).toEqual(errorResult(undefined));
  });
});
