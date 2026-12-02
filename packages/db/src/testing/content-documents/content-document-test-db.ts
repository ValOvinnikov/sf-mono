import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
import {
  insertTestContentDocument,
  readTestContentDocument,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestUser,
  MOCK_USER_NAME,
  type TTestDb,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

type TTestContentCopies = Parameters<typeof insertTestContentDocument>[2];

export async function insertTestContentDocumentAtRevision(
  db: TTestDb,
  tenantId: string,
  copies: TTestContentCopies,
): Promise<number> {
  await insertTestContentDocument(db, tenantId, copies);

  return (await readTestContentDocument(db, tenantId))?.revision ?? 0;
}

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

  function readAllStored(tenantId: string = tenant().id) {
    return readTestContentDocuments(db(), tenantId);
  }

  return {
    db,
    tenant,
    editor: () => editor,
    readStored: (tenantId: string = tenant().id) =>
      readTestContentDocument(db(), tenantId),
    readAllStored,
    expectNothingWritten: async <TResult>(
      act: () => Promise<TResult>,
      tenantId: string = tenant().id,
    ): Promise<TResult> => {
      const before = await readAllStored(tenantId);
      const result = await act();
      expect(await readAllStored(tenantId)).toEqual(before);

      return result;
    },
    storeAtRevision: (
      copies: TTestContentCopies,
      tenantId: string = tenant().id,
    ) => insertTestContentDocumentAtRevision(db(), tenantId, copies),
  };
}
