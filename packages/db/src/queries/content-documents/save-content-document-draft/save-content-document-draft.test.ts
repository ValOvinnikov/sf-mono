import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_DELETED_AT,
  readTestContentDocument,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  buildTestPost,
  buildTestPostTakeaways,
} from '@shinefold/db/testing/content-documents/post-fixtures';
import {
  insertTestContentReference,
  mockReferringContentDocument,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { eq } from 'drizzle-orm';

import { saveContentDocumentDraft } from './save-content-document-draft';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();
let saver: TUser;
const KEPT_FIELDS = [POST_TAKEAWAYS_FIELD];

beforeEach(async () => {
  saver = await insertTestUser(
    db(),
    userPersonalColumns({ name: MOCK_USER_NAME }),
  );
});

afterEach(async () => {
  await db().delete(schema.users);
});

function readStored(tenantId: string = tenant().id) {
  return readTestContentDocument(db(), tenantId);
}

describe(saveContentDocumentDraft, () => {
  describe('given no revision', () => {
    const draft = buildTestContentDocument();

    it('stores a new document with only a draft copy at revision 1 and its saver', async () => {
      const result = await saveContentDocumentDraft(
        tenant().id,
        draft,
        undefined,
        saver.id,
      );

      expect(result).toEqual({ ok: true, data: { revision: 1 } });
      expect(await readStored()).toMatchObject({
        draft,
        published: null,
        revision: 1,
        updatedBy: saver.id,
      });
    });

    it('does not overwrite a document whose id is already taken', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument(),
      });

      const result = await saveContentDocumentDraft(
        tenant().id,
        draft,
        undefined,
        saver.id,
      );

      expect(result.ok).toBe(false);
      expect((await readStored())?.draft).toBeNull();
    });
  });

  describe('for a stored document', () => {
    const storedDraft = buildTestContentDocument();
    const published = buildTestContentDocument();
    let revision: number;
    let updatedAt: Date;

    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: storedDraft,
        published,
        updatedBy: saver.id,
      });
      const stored = await readStored();
      revision = stored?.revision ?? 0;
      updatedAt = stored?.updatedAt ?? new Date();
    });

    it('replaces the draft copy at the revision read and keeps the published copy', async () => {
      const draft = buildTestContentDocument();

      const result = await saveContentDocumentDraft(
        tenant().id,
        draft,
        revision,
        saver.id,
      );

      expect(result).toEqual({ ok: true, data: { revision: revision + 1 } });
      expect(await readStored()).toMatchObject({
        draft,
        published,
        revision: revision + 1,
      });
    });

    it('changes nothing at an older revision and returns the last save', async () => {
      const result = await saveContentDocumentDraft(
        tenant().id,
        buildTestContentDocument(),
        revision - 1,
        saver.id,
      );

      expect(result).toEqual({
        ok: false,
        error: { revision, updatedAt, updatedByName: MOCK_USER_NAME },
      });
      expect((await readStored())?.draft).toEqual(storedDraft);
    });

    it('returns no saver name once the saver is deleted, keeping the document', async () => {
      await db().delete(schema.users).where(eq(schema.users.id, saver.id));

      const result = await saveContentDocumentDraft(
        tenant().id,
        buildTestContentDocument(),
        revision - 1,
        saver.id,
      );

      expect(result).toEqual({
        ok: false,
        error: { revision, updatedAt, updatedByName: undefined },
      });
      expect((await readStored())?.updatedBy).toBeNull();
    });

    it('replaces the draft copy’s references and keeps the published copy’s', async () => {
      await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT);
      await insertTestContentReference(db(), tenant().id);

      await saveContentDocumentDraft(
        tenant().id,
        mockReferringContentDocument([
          MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
        revision,
        saver.id,
      );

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
  });

  describe('with kept fields', () => {
    const storedTakeaways = buildTestPostTakeaways();
    const withoutSummary = buildTestPost();
    const sent = { ...withoutSummary, postTakeaways: buildTestPostTakeaways() };

    async function saveKept(revision: TMaybeUndefined<number>) {
      return saveContentDocumentDraft(
        tenant().id,
        sent,
        revision,
        saver.id,
        KEPT_FIELDS,
      );
    }

    it.each([
      ['draft', { draft: buildTestPost({ postTakeaways: storedTakeaways }) }],
      [
        'published copy when there is no draft',
        { published: buildTestPost({ postTakeaways: storedTakeaways }) },
      ],
    ])('keeps the stored summary from the %s', async (_, copies) => {
      await insertTestContentDocument(db(), tenant().id, copies);

      const result = await saveKept((await readStored())?.revision);

      expect(result.ok).toBe(true);
      expect((await readStored())?.draft).toEqual({
        ...sent,
        postTakeaways: storedTakeaways,
      });
    });

    it('leaves a field absent from the draft absent, whatever the published copy holds', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: buildTestPost(),
        published: buildTestPost({ postTakeaways: storedTakeaways }),
      });

      await saveKept((await readStored())?.revision);

      expect((await readStored())?.draft).toEqual(withoutSummary);
    });

    it('leaves the field absent from a new document', async () => {
      await saveKept(undefined);

      expect((await readStored())?.draft).toEqual(withoutSummary);
    });
  });

  it('does not save a document in the trash', async () => {
    const draft = buildTestContentDocument();
    await insertTestContentDocument(db(), tenant().id, {
      draft,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await saveContentDocumentDraft(
      tenant().id,
      buildTestContentDocument(),
      (await readStored())?.revision,
      saver.id,
    );

    expect(result).toEqual({ ok: false, error: undefined });
    expect((await readStored())?.draft).toEqual(draft);
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const draft = buildTestContentDocument();
    await insertTestContentDocument(db(), otherTenantId, { draft });
    const before = await readStored(otherTenantId);

    const result = await saveContentDocumentDraft(
      tenant().id,
      buildTestContentDocument(),
      before?.revision,
      saver.id,
    );

    expect(result.ok).toBe(false);
    expect(await readStored(otherTenantId)).toMatchObject({
      draft,
      revision: before?.revision,
    });
  });
});
