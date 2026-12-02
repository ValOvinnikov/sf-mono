import { CONTENT_COPY } from '@shinefold/db/constants';
import { saveContentDocumentDraft } from '@shinefold/db/queries/content-documents/save-content-document-draft';
import * as schema from '@shinefold/db/schema';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  readTestContentDocument,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  buildTestPost,
  buildTestPostTakeaways,
} from '@shinefold/db/testing/content-documents/post-fixtures';
import {
  insertTestContentReference,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { readTestTenant } from '@shinefold/db/testing/test-tenant';

import { setPostSummaryDraft } from './set-post-summary-draft';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();
const takeaways = buildTestPostTakeaways();

afterEach(async () => {
  await db().delete(schema.users);
});

function readStored(tenantId: string = tenant().id) {
  return readTestContentDocument(db(), tenantId);
}

describe(setPostSummaryDraft, () => {
  it('creates a draft from the published post with its summary and references', async () => {
    const published = buildTestPost();
    await insertTestContentDocument(db(), tenant().id, { published });
    await insertTestContentReference(db(), tenant().id);
    const before = await readStored();

    const result = await setPostSummaryDraft(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      takeaways,
    );

    expect(result).toBe(true);
    expect(await readStored()).toMatchObject({
      draft: { ...published, postTakeaways: takeaways },
      published,
      revision: before?.revision,
    });
    expect(await selectTestContentReferences(db())).toEqual([
      {
        toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        copy: CONTENT_COPY.DRAFT,
      },
      {
        toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        copy: CONTENT_COPY.PUBLISHED,
      },
    ]);
  });

  describe('for a post with a draft', () => {
    const draft = buildTestPost({ postTakeaways: buildTestPostTakeaways() });
    const published = buildTestPost();
    let userId: string;
    let before: Awaited<ReturnType<typeof readStored>>;

    beforeEach(async () => {
      ({ id: userId } = await insertTestUser(db()));
      await insertTestContentDocument(db(), tenant().id, {
        draft,
        published,
        updatedBy: userId,
      });
      await insertTestContentReference(db(), tenant().id);
      await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT, {
        toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      });
      before = await readStored();
      await setPostSummaryDraft(
        tenant().id,
        MOCK_CONTENT_DOCUMENT_ID,
        takeaways,
      );
    });

    it('changes only the draft’s summary, not its revision, saver or content version', async () => {
      const stored = await readStored();
      const { contentVersion } = await readTestTenant(db(), tenant().id);
      expect(stored).toMatchObject({
        draft: { ...draft, postTakeaways: takeaways },
        published,
        revision: before?.revision,
        updatedBy: userId,
      });
      expect(stored?.updatedAt.getTime()).toBeGreaterThanOrEqual(
        before?.updatedAt.getTime() ?? 0,
      );
      expect(contentVersion).toBe(tenant().contentVersion);
      expect(await selectTestContentReferences(db())).toEqual([
        {
          toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.DRAFT,
        },
        {
          toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.PUBLISHED,
        },
      ]);
    });

    it('lets a save at the revision read before it succeed', async () => {
      const result = await saveContentDocumentDraft(
        tenant().id,
        buildTestPost(),
        before?.revision,
        userId,
      );

      expect(result.ok).toBe(true);
    });
  });

  it.each([
    ['another type', { published: buildTestContentDocument() }],
    ['the trash', { published: buildTestPost(), deletedAt: MOCK_DELETED_AT }],
  ])('changes nothing for a document of %s', async (_, copies) => {
    await insertTestContentDocument(db(), tenant().id, copies);
    const before = await readStored();

    const result = await setPostSummaryDraft(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      takeaways,
    );

    expect(result).toBe(false);
    expect(await readStored()).toEqual(before);
  });

  it('changes nothing for a post that does not exist', async () => {
    const result = await setPostSummaryDraft(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      takeaways,
    );

    expect(result).toBe(false);
    expect(await readStored()).toBeUndefined();
  });

  it('leaves another tenant’s post with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, {
      published: buildTestPost(),
    });
    const before = await readStored(otherTenantId);

    const result = await setPostSummaryDraft(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      takeaways,
    );

    expect(result).toBe(false);
    expect(await readStored(otherTenantId)).toEqual(before);
  });
});
