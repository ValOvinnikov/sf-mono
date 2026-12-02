import { CONTENT_COPY } from '@shinefold/db/constants';
import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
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
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { publishContentDocument } from './publish-content-document';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
let publisher: TUser;

beforeEach(async () => {
  publisher = await insertTestUser(
    db(),
    userPersonalColumns({ name: MOCK_USER_NAME }),
  );
});

afterEach(async () => {
  await db().delete(schema.contentReferences);
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

async function readStored(tenantId: string = tenant().id) {
  const [stored] = await readTestContentDocuments(db(), tenantId);

  return stored;
}

async function readContentVersion(tenantId: string = tenant().id) {
  const { contentVersion } = await readTestTenant(db(), tenantId);

  return contentVersion;
}

async function insertStored(
  copies: Parameters<typeof insertTestContentDocument>[2],
) {
  await insertTestContentDocument(db(), tenant().id, copies);
  const stored = await readStored();

  return stored?.revision ?? 0;
}

function publish(revision: number) {
  return publishContentDocument(
    tenant().id,
    MOCK_CONTENT_DOCUMENT_ID,
    revision,
    publisher.id,
  );
}

describe(publishContentDocument, () => {
  const draft = buildTestContentDocument();

  it('puts a draft-only document live by its publisher and raises the content version', async () => {
    const revision = await insertStored({ draft });

    const result = await publish(revision);

    expect(result).toEqual(
      okResult({ revision: revision + 1, before: undefined, after: draft }),
    );
    expect(await readStored()).toMatchObject({
      draft: null,
      published: draft,
      revision: revision + 1,
      updatedBy: publisher.id,
      publishedAt: expect.any(Date),
    });
    expect(await readContentVersion()).toBe(tenant().contentVersion + 1);
  });

  it('returns the old and the new published copy of a changed document', async () => {
    const published = buildTestContentDocument();
    const revision = await insertStored({ draft, published });

    const result = await publish(revision);

    expect(result).toEqual(
      okResult({ revision: revision + 1, before: published, after: draft }),
    );
  });

  it('changes nothing at an older revision and returns the last save', async () => {
    const revision = await insertStored({ draft, updatedBy: publisher.id });
    const before = await readStored();

    const result = await publish(revision - 1);

    expect(result).toEqual(
      errorResult({
        revision,
        updatedAt: before?.updatedAt,
        updatedByName: MOCK_USER_NAME,
      }),
    );
    expect(await readStored()).toEqual(before);
    expect(await readContentVersion()).toBe(tenant().contentVersion);
  });

  it.each<[string, Parameters<typeof insertTestContentDocument>[2]]>([
    ['with no draft', { published: buildTestContentDocument() }],
    [
      'in the trash',
      { draft: buildTestContentDocument(), deletedAt: MOCK_DELETED_AT },
    ],
  ])('changes nothing for a document %s', async (_case, copies) => {
    const revision = await insertStored(copies);
    const before = await readStored();

    const result = await publish(revision);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored()).toEqual(before);
    expect(await readContentVersion()).toBe(tenant().contentVersion);
  });

  it('lists the document’s references as published and none as draft', async () => {
    const revision = await insertStored({
      draft: mockReferringContentDocument([
        MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      ]),
      published: buildTestContentDocument(),
    });
    await insertTestContentReference(db(), tenant().id);
    await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT, {
      toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
    });

    await publish(revision);

    expect(await selectTestContentReferences(db())).toEqual([
      {
        toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        copy: CONTENT_COPY.PUBLISHED,
      },
    ]);
  });

  it('leaves another tenant’s document and content version unchanged', async () => {
    const { id: otherTenantId, contentVersion } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, { draft });
    const before = await readStored(otherTenantId);

    const result = await publish(before?.revision ?? 0);

    expect(result).toEqual(errorResult(undefined));
    expect(await readStored(otherTenantId)).toEqual(before);
    expect(await readContentVersion(otherTenantId)).toBe(contentVersion);
  });
});
