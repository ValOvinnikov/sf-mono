import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { readTestContentVersion } from '@shinefold/db/testing/test-tenant';

import { writePublishedCopies } from './published-copies-write';

vi.mock('@shinefold/db/client');

const { db, tenant, editor, readAllStored, expectNothingWritten } =
  useContentEditorTestDb();

const drafts = [
  buildTestContentDocument(),
  buildTestContentDocument({ _id: MOCK_OTHER_CONTENT_DOCUMENT_ID }),
];

describe(writePublishedCopies, () => {
  it('writes nothing when one listed document has moved on', async () => {
    await Promise.all(
      drafts.map((draft) =>
        insertTestContentDocument(db(), tenant().id, { draft }),
      ),
    );
    const [current, stale] = await readAllStored();
    const listed = [
      { id: current?.id ?? '', revision: current?.revision ?? 0 },
      { id: stale?.id ?? '', revision: (stale?.revision ?? 0) - 1 },
    ];

    const written = await expectNothingWritten(() =>
      writePublishedCopies(tenant().id, listed, drafts, editor().id),
    );

    expect(written).toEqual([]);
    expect(await readTestContentVersion(db(), tenant().id)).toBe(
      tenant().contentVersion,
    );
  });
});
