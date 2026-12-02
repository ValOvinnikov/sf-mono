import { CONTENT_COPY } from '@shinefold/db/constants';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestContentReference,
  insertTestContentReferenceForEachCopy,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { readTestTenant } from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { unpublishContentDocument } from './unpublish-content-document';

vi.mock('@shinefold/db/client');

const { db, tenant, editor, readStored, storeAtRevision } =
  useContentEditorTestDb();
const published = buildTestContentDocument();

function unpublishAt(revision: number) {
  return unpublishContentDocument(
    tenant().id,
    MOCK_CONTENT_DOCUMENT_ID,
    revision,
    editor().id,
  );
}

async function expectUnchanged(revision: number) {
  const { contentVersion } = await readTestTenant(db(), tenant().id);
  expect((await readStored())?.revision).toBe(revision);
  expect(contentVersion).toBe(tenant().contentVersion);
}

describe(unpublishContentDocument, () => {
  describe('for a published document with no draft', () => {
    let revision: number;

    beforeEach(async () => {
      revision = await storeAtRevision({
        published,
        updatedBy: editor().id,
      });
    });

    it('makes the published copy the draft and raises the content version', async () => {
      const result = await unpublishAt(revision);

      const { contentVersion } = await readTestTenant(db(), tenant().id);
      expect(result).toEqual(okResult({ published, revision: revision + 1 }));
      expect(await readStored()).toMatchObject({
        draft: published,
        published: null,
        publishedAt: null,
        updatedBy: editor().id,
        revision: revision + 1,
      });
      expect(contentVersion).toBe(tenant().contentVersion + 1);
    });

    it('lists the published copy’s references as draft and none as published', async () => {
      await insertTestContentReference(db(), tenant().id);

      await unpublishAt(revision);

      expect(await selectTestContentReferences(db())).toEqual([
        { toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID, copy: CONTENT_COPY.DRAFT },
      ]);
    });

    it('changes nothing at an older revision and returns the last save', async () => {
      const { updatedAt } = (await readStored()) ?? {};

      const result = await unpublishAt(revision - 1);

      expect(result).toEqual(
        errorResult({ revision, updatedAt, updatedByName: MOCK_USER_NAME }),
      );
      expect((await readStored())?.published).toEqual(published);
      await expectUnchanged(revision);
    });
  });

  describe('for a published document with a draft', () => {
    const draft = buildTestContentDocument();
    let revision: number;

    beforeEach(async () => {
      revision = await storeAtRevision({ draft, published });
      await insertTestContentReferenceForEachCopy(db(), tenant().id);
    });

    it('keeps the draft unchanged and returns the copy readers were seeing', async () => {
      const result = await unpublishAt(revision);

      expect(result).toEqual(okResult({ published, revision: revision + 1 }));
      expect(await readStored()).toMatchObject({ draft, published: null });
    });

    it('keeps the draft copy’s references and drops the published copy’s', async () => {
      await unpublishAt(revision);

      expect(await selectTestContentReferences(db())).toEqual([
        {
          toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.DRAFT,
        },
      ]);
    });
  });

  it('refuses a draft-only document', async () => {
    const revision = await storeAtRevision({ draft: published });

    const result = await unpublishAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect((await readStored())?.draft).toEqual(published);
    await expectUnchanged(revision);
  });

  it('refuses a document in the trash', async () => {
    const revision = await storeAtRevision({
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await unpublishAt(revision);

    expect(result).toEqual(errorResult(undefined));
    expect((await readStored())?.published).toEqual(published);
    await expectUnchanged(revision);
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const revision = await storeAtRevision({ published }, otherTenantId);

    const result = await unpublishAt(revision);

    const other = await readTestTenant(db(), otherTenantId);
    expect(result).toEqual(errorResult(undefined));
    expect(await readStored(otherTenantId)).toMatchObject({
      published,
      revision,
    });
    expect(other.contentVersion).toBe(tenant().contentVersion);
  });
});
