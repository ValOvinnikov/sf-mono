import { CONTENT_COPY, CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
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
import { readTestContentVersion } from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { publishContentDocuments } from './publish-content-documents';

vi.mock('@shinefold/db/client');

const { db, tenant, editor, readAllStored, expectNothingWritten } =
  useContentEditorTestDb();

const MOCK_MODULE_IDS = [
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
];
const pageDraft = mockReferringContentDocument(MOCK_MODULE_IDS);
const moduleDrafts = MOCK_MODULE_IDS.map((id) =>
  buildTestContentDocument({ _id: id }),
);
const modulesPublished = MOCK_MODULE_IDS.map((id) =>
  buildTestContentDocument({ _id: id }),
);

async function readListed(tenantId: string = tenant().id) {
  const stored = await readAllStored(tenantId);

  return stored.map(({ id, revision }) => ({ id, revision }));
}

function readContentVersion(tenantId: string = tenant().id) {
  return readTestContentVersion(db(), tenantId);
}

async function storePage(tenantId: string = tenant().id) {
  await insertTestContentDocument(db(), tenantId, { draft: pageDraft });
}

async function storePageWithChangedModules() {
  await storePage();
  await Promise.all(
    moduleDrafts.map((draft, index) =>
      insertTestContentDocument(db(), tenant().id, {
        draft,
        published: modulesPublished[index],
      }),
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
      expect(await readAllStored()).toEqual(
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
      [...MOCK_MODULE_IDS].sort().map((toId) => ({
        toId,
        copy: CONTENT_COPY.PUBLISHED,
      })),
    );
  });

  it('publishes nothing when a module’s revision has moved and names who saved it', async () => {
    await storePage();
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({
        _id: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
      }),
      updatedBy: editor().id,
    });
    const listed = await readListed();
    const moved = (await readAllStored()).find(
      ({ id }) => id === MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
    );

    const result = await expectNothingWritten(() =>
      publish(
        listed.map((entry) =>
          entry.id === MOCK_REFERENCED_CONTENT_DOCUMENT_ID
            ? { ...entry, revision: entry.revision - 1 }
            : entry,
        ),
      ),
    );

    expect(result).toEqual(
      errorResult([
        {
          id: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
          lastSave: {
            revision: moved?.revision,
            updatedAt: moved?.updatedAt,
            updatedByName: MOCK_USER_NAME,
          },
        },
      ]),
    );
    expect(await readContentVersion()).toBe(tenant().contentVersion);
  });

  it.each([
    [
      'with no draft',
      {
        published: buildTestContentDocument({
          _id: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        }),
      },
      CONTENT_WRITE_REFUSAL.NO_DRAFT,
    ],
    [
      'in the trash',
      {
        draft: buildTestContentDocument({
          _id: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        }),
        deletedAt: MOCK_DELETED_AT,
      },
      CONTENT_WRITE_REFUSAL.IN_TRASH,
    ],
  ])(
    'publishes nothing when a listed document is %s and names it',
    async (_case, copies, reason) => {
      await storePage();
      await insertTestContentDocument(db(), tenant().id, copies);
      const listed = await readListed();

      const result = await expectNothingWritten(() => publish(listed));

      expect(result).toEqual(
        errorResult([{ id: MOCK_REFERENCED_CONTENT_DOCUMENT_ID, reason }]),
      );
      expect(await readContentVersion()).toBe(tenant().contentVersion);
    },
  );

  it('never writes another tenant’s documents', async () => {
    const { id: otherTenantId, contentVersion } = await insertTestTenant(db());
    await storePage(otherTenantId);
    const listed = await readListed(otherTenantId);

    const result = await expectNothingWritten(
      () => publish(listed),
      otherTenantId,
    );

    expect(result).toEqual(
      errorResult([
        {
          id: MOCK_CONTENT_DOCUMENT_ID,
          reason: CONTENT_WRITE_REFUSAL.NOT_FOUND,
        },
      ]),
    );
    expect(await readContentVersion(otherTenantId)).toBe(contentVersion);
  });
});
