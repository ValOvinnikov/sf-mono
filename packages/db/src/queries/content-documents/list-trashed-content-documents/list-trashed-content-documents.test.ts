import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  MOCK_TITLE_PATH_BY_TYPE,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_EMAIL,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { listTrashedContentDocuments } from './list-trashed-content-documents';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const draft = buildTestContentDocument();
const published = buildTestContentDocument();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

async function insertTrashedDocumentDeletedBy(deletedBy: string) {
  await insertTestContentDocument(db(), tenant().id, {
    draft,
    published,
    deletedAt: MOCK_DELETED_AT,
    deletedBy,
  });
}

describe(listTrashedContentDocuments, () => {
  it('lists a trashed document with its draft title, deleter and time', async () => {
    const { id: userId } = await insertTestUser(
      db(),
      userPersonalColumns({ email: MOCK_USER_EMAIL, name: MOCK_USER_NAME }),
    );
    await insertTrashedDocumentDeletedBy(userId);

    const trashed = await listTrashedContentDocuments(
      tenant().id,
      MOCK_TITLE_PATH_BY_TYPE,
    );

    expect(trashed).toEqual([
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: MOCK_CONTENT_DOCUMENT_TYPE,
        title: draft[MOCK_CONTENT_DOCUMENT_TITLE_PATH],
        deletedAt: MOCK_DELETED_AT,
        deletedByName: MOCK_USER_NAME,
      },
    ]);
  });

  it('names a deleter with no name by their email', async () => {
    const { id: userId } = await insertTestUser(
      db(),
      userPersonalColumns({ email: MOCK_USER_EMAIL }),
    );
    await insertTrashedDocumentDeletedBy(userId);

    const [trashed] = await listTrashedContentDocuments(
      tenant().id,
      MOCK_TITLE_PATH_BY_TYPE,
    );

    expect(trashed?.deletedByName).toBe(MOCK_USER_EMAIL);
  });

  it('keeps a document whose deleter was removed, with no deleter', async () => {
    const { id: userId } = await insertTestUser(db());
    await insertTrashedDocumentDeletedBy(userId);

    await db().delete(schema.users).where(eq(schema.users.id, userId));
    const [trashed] = await listTrashedContentDocuments(
      tenant().id,
      MOCK_TITLE_PATH_BY_TYPE,
    );

    expect(trashed?.id).toBe(MOCK_CONTENT_DOCUMENT_ID);
    expect(trashed?.deletedByName).toBeNull();
  });

  it('lists neither live documents nor another tenant’s trash', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), tenant().id, { published });
    await insertTestContentDocument(db(), otherTenantId, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const trashed = await listTrashedContentDocuments(
      tenant().id,
      MOCK_TITLE_PATH_BY_TYPE,
    );

    expect(trashed).toEqual([]);
  });
});
