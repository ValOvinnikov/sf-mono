import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestContentReference,
  mockReferringContentDocument,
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

import { publishContentDocuments } from './publish-content-documents';

vi.mock('@shinefold/db/client');

const { db, tenant, editor } = useContentEditorTestDb();

const MODULE_IDS = [
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
];
const [CHANGED_MODULE_ID = MOCK_REFERENCED_CONTENT_DOCUMENT_ID] = MODULE_IDS;
const pageDraft = mockReferringContentDocument(MODULE_IDS);
const moduleDrafts = MODULE_IDS.map((id) =>
  buildTestContentDocument({ _id: id }),
);
const modulesPublished = MODULE_IDS.map((id) =>
  buildTestContentDocument({ _id: id }),
);

async function readStoredDocuments(tenantId: string = tenant().id) {
  return readTestContentDocuments(db(), tenantId);
}

async function readListed(tenantId: string = tenant().id) {
  const stored = await readStoredDocuments(tenantId);

  return stored.map(({ id, revision }) => ({ id, revision }));
}

async function readContentVersion(tenantId: string = tenant().id) {
  const { contentVersion } = await readTestTenant(db(), tenantId);

  return contentVersion;
}

async function storeModule(
  draft: TContentDocument,
  published: TContentDocument,
  copies: Parameters<typeof insertTestContentDocument>[2] = {},
) {
  await insertTestContentDocument(db(), tenant().id, {
    draft,
    published,
    ...copies,
  });
}

async function storePageWithChangedModules() {
  await insertTestContentDocument(db(), tenant().id, { draft: pageDraft });
  await Promise.all(
    moduleDrafts.map((draft, index) =>
      storeModule(draft, modulesPublished[index] ?? draft),
    ),
  );
}

function publish(listed: Awaited<ReturnType<typeof readListed>>) {
  return publishContentDocuments(tenant().id, listed, editor().id);
}

describe(publishContentDocuments, () => {
  describe('for a page with two changed modules', () => {
    let result: Awaited<ReturnType<typeof publish>>;

    beforeEach(async () => {
      await storePageWithChangedModules();
      result = await publish(await readListed());
    });

    it('puts all three live and raises the content version once', async () => {
      expect(result.ok).toBe(true);
      expect(await readStoredDocuments()).toEqual(
        expect.arrayContaining(
          [pageDraft, ...moduleDrafts].map((draft) =>
            expect.objectContaining({
              id: draft._id,
              draft: null,
              published: draft,
              updatedBy: editor().id,
              publishedAt: expect.any(Date),
            }),
          ),
        ),
      );
      expect(await readContentVersion()).toBe(tenant().contentVersion + 1);
    });

    it('returns the copies before and after, none before a first publish', () => {
      expect(result).toEqual(
        okResult(
          expect.arrayContaining([
            {
              id: MOCK_CONTENT_DOCUMENT_ID,
              revision: expect.any(Number),
              before: undefined,
              after: pageDraft,
            },
            ...moduleDrafts.map((draft, index) => ({
              id: draft._id,
              revision: expect.any(Number),
              before: modulesPublished[index],
              after: draft,
            })),
          ]),
        ),
      );
    });
  });

  it('lists each document’s references as its new published copy', async () => {
    await storePageWithChangedModules();
    await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT);
    await insertTestContentReference(
      db(),
      tenant().id,
      CONTENT_COPY.PUBLISHED,
      {
        toId: MOCK_CONTENT_DOCUMENT_ID,
      },
    );

    await publish(await readListed());

    expect(await selectTestContentReferences(db())).toEqual(
      [...MODULE_IDS].sort().map((toId) => ({
        toId,
        copy: CONTENT_COPY.PUBLISHED,
      })),
    );
  });

  it('publishes nothing when a module’s revision has moved and names who saved it', async () => {
    await insertTestContentDocument(db(), tenant().id, { draft: pageDraft });
    await storeModule(
      buildTestContentDocument({ _id: CHANGED_MODULE_ID }),
      buildTestContentDocument({ _id: CHANGED_MODULE_ID }),
      { updatedBy: editor().id },
    );
    const listed = await readListed();
    const before = await readStoredDocuments();
    const moved = before.find(({ id }) => id === CHANGED_MODULE_ID);

    const result = await publish(
      listed.map((entry) =>
        entry.id === CHANGED_MODULE_ID
          ? { ...entry, revision: entry.revision - 1 }
          : entry,
      ),
    );

    expect(result).toEqual(
      errorResult([
        {
          id: CHANGED_MODULE_ID,
          reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
          lastSave: {
            revision: moved?.revision,
            updatedAt: moved?.updatedAt,
            updatedByName: MOCK_USER_NAME,
          },
        },
      ]),
    );
    expect(await readStoredDocuments()).toEqual(before);
    expect(await readContentVersion()).toBe(tenant().contentVersion);
  });

  it.each([
    [
      'with no draft',
      { published: buildTestContentDocument({ _id: CHANGED_MODULE_ID }) },
      CONTENT_WRITE_REFUSAL.NO_DRAFT,
    ],
    [
      'in the trash',
      {
        draft: buildTestContentDocument({ _id: CHANGED_MODULE_ID }),
        deletedAt: MOCK_DELETED_AT,
      },
      CONTENT_WRITE_REFUSAL.IN_TRASH,
    ],
  ])(
    'publishes nothing when a listed document is %s and names it',
    async (_case, copies, reason) => {
      await insertTestContentDocument(db(), tenant().id, { draft: pageDraft });
      await insertTestContentDocument(db(), tenant().id, copies);
      const before = await readStoredDocuments();

      const result = await publish(await readListed());

      expect(result).toEqual(errorResult([{ id: CHANGED_MODULE_ID, reason }]));
      expect(await readStoredDocuments()).toEqual(before);
      expect(await readContentVersion()).toBe(tenant().contentVersion);
    },
  );

  it('never writes another tenant’s documents', async () => {
    const { id: otherTenantId, contentVersion } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, { draft: pageDraft });
    const listed = await readListed(otherTenantId);
    const before = await readStoredDocuments(otherTenantId);

    const result = await publish(listed);

    expect(result).toEqual(
      errorResult([
        {
          id: MOCK_CONTENT_DOCUMENT_ID,
          reason: CONTENT_WRITE_REFUSAL.NOT_FOUND,
        },
      ]),
    );
    expect(await readStoredDocuments(otherTenantId)).toEqual(before);
    expect(await readContentVersion(otherTenantId)).toBe(contentVersion);
  });
});
