import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
import { readTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestUser, MOCK_USER_NAME } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

export function useContentDocumentTestDb() {
  const db = useQueryTestDb();
  const tenant = useTestTenant(db);

  afterEach(async () => {
    await db().delete(schema.contentDocuments);
  });

  return { db, tenant };
}

export function useContentEditorTestDb() {
  const { db, tenant } = useContentDocumentTestDb();
  let editor: TUser;

  beforeEach(async () => {
    editor = await insertTestUser(
      db(),
      userPersonalColumns({ name: MOCK_USER_NAME }),
    );
  });

  afterEach(async () => {
    await db().delete(schema.users);
  });

  return {
    db,
    tenant,
    editor: () => editor,
    readStored: (tenantId: string = tenant().id) =>
      readTestContentDocument(db(), tenantId),
  };
}
