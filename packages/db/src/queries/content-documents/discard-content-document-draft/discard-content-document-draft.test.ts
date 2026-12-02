import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestContentReferenceForEachCopy,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { readTestTenant } from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { discardContentDocumentDraft } from './discard-content-document-draft';

vi.mock('@shinefold/db/client');

const { db, tenant, editor, readStored, storeAtRevision } =
  useContentEditorTestDb();
const draft = buildTestContentDocument();
const published = buildTestContentDocument();

function discardAt(revision: number) {
  return discardContentDocumentDraft(
    tenant().id,
    MOCK_CONTENT_DOCUMENT_ID,
    revision,
    editor().id,
  );
}

describe(discardContentDocumentDraft, () => {
  describe('for a changed document', () => {
    let revision: number;

    beforeEach(async () => {
      revision = await storeAtRevision({
        draft,
        published,
        updatedBy: editor().id,
      });
      await insertTestContentReferenceForEachCopy(db(), tenant().id);
    });

    it('drops the draft, keeps the published copy and leaves the content version', async () => {
      const result = await discardAt(revision);

      const { contentVersion } = await readTestTenant(db(), tenant().id);
      expect(result).toEqual(okResult({ revision: revision + 1 }));
      expect(await readStored()).toMatchObject({
        draft: null,
        published,
        updatedBy: editor().id,
        revision: revision + 1,
      });
      expect(contentVersion).toBe(tenant().contentVersion);
    });

    it('drops the draft copy’s references and keeps the published copy’s', async () => {
      await discardAt(revision);

      expect(await selectTestContentReferences(db())).toEqual([
        {
          toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.PUBLISHED,
        },
      ]);
    });

    it('changes nothing at an older revision and returns the last save', async () => {
      const { updatedAt } = (await readStored()) ?? {};

      const result = await discardAt(revision - 1);

      expect(result).toEqual(
        errorResult({ revision, updatedAt, updatedByName: MOCK_USER_NAME }),
      );
      expect(await readStored()).toMatchObject({ draft, revision });
      expect(await selectTestContentReferences(db())).toHaveLength(2);
    });
  });

  it('takes the type and language columns back from the published copy', async () => {
    const revision = await storeAtRevision({
      draft: buildTestContentDocument({
        _type: MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
        language: LOCALE_ISO_CODES.NL,
      }),
      published,
    });

    await discardAt(revision);

    expect(await readStored()).toMatchObject({
      type: published._type,
      language: published.language,
    });
  });

  it('refuses a draft-only document', async () => {
    const revision = await storeAtRevision({ draft });

    const result = await discardAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored()).toMatchObject({ draft, revision });
  });

  it('refuses a document with no draft', async () => {
    const revision = await storeAtRevision({ published });

    const result = await discardAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored()).toMatchObject({ published, revision });
  });

  it('refuses a document in the trash', async () => {
    const revision = await storeAtRevision({
      draft,
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await discardAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored()).toMatchObject({ draft, revision });
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const revision = await storeAtRevision({ draft, published }, otherTenantId);

    const result = await discardAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored(otherTenantId)).toMatchObject({ draft, revision });
  });
});
