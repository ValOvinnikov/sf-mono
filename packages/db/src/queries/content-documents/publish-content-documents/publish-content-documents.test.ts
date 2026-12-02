import { REDIRECT_STATUS } from '@shinefold/config/constants';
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
  MOCK_DEFAULT_LANGUAGE,
  MOCK_DESTINATION_PATH,
  MOCK_OTHER_PATH,
  MOCK_PARENT_ID,
  MOCK_SOURCE_PATH,
  mockRedirect,
} from '@shinefold/db/testing/content-rules/fixtures';
import {
  insertTestTenant,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { readTestContentVersion } from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { publishContentDocuments } from './publish-content-documents';
import type { TRedirectToCreate, TRedirectWrites } from './redirect-writes';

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

const createdRedirect = mockRedirect();
const redirectToCreate: TRedirectToCreate = {
  id: createdRedirect._id,
  language: MOCK_DEFAULT_LANGUAGE,
  source: MOCK_SOURCE_PATH,
  destination: MOCK_DESTINATION_PATH,
  isPrefix: false,
  status: REDIRECT_STATUS.PERMANENT,
  isAutomatic: true,
};
const rebasedRedirect = mockRedirect({ destination: MOCK_SOURCE_PATH });
const removedRedirect = mockRedirect({ source: MOCK_DESTINATION_PATH });
const redirectIds = new Set([rebasedRedirect._id, removedRedirect._id]);

async function storePageWithModulesAndRedirects() {
  await storePageWithChangedModules();
  await Promise.all(
    [rebasedRedirect, removedRedirect].map((published) =>
      insertTestContentDocument(db(), tenant().id, { published }),
    ),
  );
  await insertTestContentReference(db(), tenant().id, CONTENT_COPY.PUBLISHED, {
    fromId: removedRedirect._id,
    toId: MOCK_PARENT_ID,
  });
}

async function publishWithRedirects(redirectRevisionShift = 0) {
  const stored = await readListed();
  function revisionOf(id: string) {
    return (
      (stored.find((entry) => entry.id === id)?.revision ?? 0) +
      redirectRevisionShift
    );
  }
  const redirects: TRedirectWrites = {
    create: [redirectToCreate],
    update: [
      {
        id: rebasedRedirect._id,
        revision: revisionOf(rebasedRedirect._id),
        destination: MOCK_OTHER_PATH,
      },
    ],
    remove: [
      { id: removedRedirect._id, revision: revisionOf(removedRedirect._id) },
    ],
  };

  return publishContentDocuments(
    tenant().id,
    stored.filter(({ id }) => !redirectIds.has(id)),
    editor().id,
    redirects,
  );
}

async function readStoredById(id: string) {
  const stored = await readAllStored();

  return stored.find((document) => document.id === id);
}

describe(publishContentDocuments, () => {
  describe('with redirect writes', () => {
    beforeEach(async () => {
      await storePageWithModulesAndRedirects();
    });

    describe('when every revision is current', () => {
      let result: Awaited<ReturnType<typeof publishWithRedirects>>;

      beforeEach(async () => {
        result = await publishWithRedirects();
      });

      it('puts the page, its modules and a published automatic redirect live in one write', async () => {
        expect(result.ok).toBe(true);
        expect(await readAllStored()).toEqual(
          expect.arrayContaining([
            ...[pageDraft, ...moduleDrafts].map((draft) =>
              expect.objectContaining({ id: draft._id, published: draft }),
            ),
            expect.objectContaining({
              id: createdRedirect._id,
              type: createdRedirect._type,
              language: MOCK_DEFAULT_LANGUAGE,
              draft: null,
              published: expect.objectContaining({
                _id: createdRedirect._id,
                _type: createdRedirect._type,
                isAutomatic: true,
                status: REDIRECT_STATUS.PERMANENT,
              }),
            }),
          ]),
        );
        expect(await readContentVersion()).toBe(tenant().contentVersion + 1);
      });

      it('rebases one redirect and deletes another with its references', async () => {
        expect(await readStoredById(rebasedRedirect._id)).toEqual(
          expect.objectContaining({
            published: { ...rebasedRedirect, destination: MOCK_OTHER_PATH },
          }),
        );
        expect(await readStoredById(removedRedirect._id)).toBeUndefined();
        expect(await selectTestContentReferences(db())).toEqual(
          [...MOCK_MODULE_IDS].sort().map((toId) => ({
            toId,
            copy: CONTENT_COPY.PUBLISHED,
          })),
        );
      });

      it('returns each redirect’s published copy before and after', async () => {
        expect(result.ok && result.data.redirects).toEqual(
          expect.arrayContaining([
            {
              id: createdRedirect._id,
              before: undefined,
              after: expect.objectContaining({ _id: createdRedirect._id }),
            },
            {
              id: rebasedRedirect._id,
              before: rebasedRedirect,
              after: { ...rebasedRedirect, destination: MOCK_OTHER_PATH },
            },
            {
              id: removedRedirect._id,
              before: removedRedirect,
              after: undefined,
            },
          ]),
        );
      });
    });

    it('writes nothing when a listed redirect changed after it was read', async () => {
      const result = await expectNothingWritten(() => publishWithRedirects(-1));

      expect(result).toEqual(
        errorResult(
          [rebasedRedirect, removedRedirect].map(({ _id }) => ({
            id: _id,
            reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
            lastSave: expect.objectContaining({ revision: expect.any(Number) }),
          })),
        ),
      );
      expect(await readContentVersion()).toBe(tenant().contentVersion);
    });
  });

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
        okResult({
          documents: expect.arrayContaining([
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
          redirects: [],
        }),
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
