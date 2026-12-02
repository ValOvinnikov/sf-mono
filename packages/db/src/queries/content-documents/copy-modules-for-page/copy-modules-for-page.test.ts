import { CONTENT_COPY, CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestContentReference,
  mockReferringContentDocument,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { errorResult, okResult } from '@shinefold/utils';

import { copyModulesForPage } from './copy-modules-for-page';

vi.mock('@shinefold/db/client');

const { db, tenant, editor } = useContentEditorTestDb();

const SHARED_MODULE_ID = MOCK_REFERENCED_CONTENT_DOCUMENT_ID;
const COPIED_MODULE_ID = MOCK_OTHER_CONTENT_DOCUMENT_ID;
const sharedModule = buildTestContentDocument({ _id: SHARED_MODULE_ID });
const copiedModule = buildTestContentDocument({ _id: COPIED_MODULE_ID });
const pageDraft = mockReferringContentDocument([COPIED_MODULE_ID]);

async function readStoredDocuments(tenantId: string = tenant().id) {
  return readTestContentDocuments(db(), tenantId);
}

async function readStoredDocument(id: string) {
  const stored = await readStoredDocuments();

  return stored.find((document) => document.id === id);
}

async function storePage(
  copies: Parameters<typeof insertTestContentDocument>[2] = {},
  tenantId: string = tenant().id,
) {
  await insertTestContentDocument(db(), tenantId, {
    draft: mockReferringContentDocument([SHARED_MODULE_ID]),
    updatedBy: editor().id,
    ...copies,
  });
  const [stored] = await readStoredDocuments(tenantId);

  return stored?.revision ?? 0;
}

function copy(revision: number) {
  return copyModulesForPage(
    tenant().id,
    pageDraft,
    revision,
    [copiedModule],
    editor().id,
  );
}

describe(copyModulesForPage, () => {
  beforeEach(async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: sharedModule,
      published: buildTestContentDocument({ _id: SHARED_MODULE_ID }),
    });
  });

  describe('for a live page', () => {
    let revision: number;

    beforeEach(async () => {
      revision = await storePage();
    });

    it('points the page at a new draft module and keeps the shared one', async () => {
      const sharedBefore = await readStoredDocument(SHARED_MODULE_ID);

      const result = await copy(revision);

      expect(result).toEqual(okResult({ revision: revision + 1 }));
      expect(await readStoredDocument(MOCK_CONTENT_DOCUMENT_ID)).toMatchObject({
        draft: pageDraft,
        revision: revision + 1,
        updatedBy: editor().id,
      });
      expect(await readStoredDocument(COPIED_MODULE_ID)).toMatchObject({
        draft: copiedModule,
        published: null,
        updatedBy: editor().id,
      });
      expect(await readStoredDocument(SHARED_MODULE_ID)).toEqual(sharedBefore);
    });

    it('lists the page’s draft references at the new module', async () => {
      await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT);

      await copy(revision);

      expect(await selectTestContentReferences(db())).toEqual([
        { toId: COPIED_MODULE_ID, copy: CONTENT_COPY.DRAFT },
      ]);
    });

    it('creates no module and leaves the page unchanged when its revision has moved', async () => {
      const before = await readStoredDocuments();
      const page = before.find(({ id }) => id === MOCK_CONTENT_DOCUMENT_ID);

      const result = await copy(revision - 1);

      expect(result).toEqual(
        errorResult([
          {
            id: MOCK_CONTENT_DOCUMENT_ID,
            reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
            lastSave: {
              revision,
              updatedAt: page?.updatedAt,
              updatedByName: MOCK_USER_NAME,
            },
          },
        ]),
      );
      expect(await readStoredDocuments()).toEqual(before);
    });

    it('creates no module and leaves the page unchanged when a new id already exists', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: copiedModule,
      });
      const before = await readStoredDocuments();

      const result = await copy(revision);

      expect(result).toEqual(
        errorResult([
          { id: COPIED_MODULE_ID, reason: CONTENT_WRITE_REFUSAL.ID_TAKEN },
        ]),
      );
      expect(await readStoredDocuments()).toEqual(before);
    });
  });

  it('creates no module for a page in the trash', async () => {
    const revision = await storePage({ deletedAt: MOCK_DELETED_AT });
    const before = await readStoredDocuments();

    const result = await copy(revision);

    expect(result).toEqual(
      errorResult([
        {
          id: MOCK_CONTENT_DOCUMENT_ID,
          reason: CONTENT_WRITE_REFUSAL.IN_TRASH,
        },
      ]),
    );
    expect(await readStoredDocuments()).toEqual(before);
  });

  it('never writes another tenant’s page', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const revision = await storePage({}, otherTenantId);
    const before = await readStoredDocuments(otherTenantId);

    const result = await copy(revision);

    expect(result).toEqual(
      errorResult([
        {
          id: MOCK_CONTENT_DOCUMENT_ID,
          reason: CONTENT_WRITE_REFUSAL.NOT_FOUND,
        },
      ]),
    );
    expect(await readStoredDocuments(otherTenantId)).toEqual(before);
    expect(await readStoredDocument(COPIED_MODULE_ID)).toBeUndefined();
  });
});
