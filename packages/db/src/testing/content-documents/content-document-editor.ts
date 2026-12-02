import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
import {
  insertTestContentDocument,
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

function useTestContentEditor(db: () => TTestDb): () => TUser {
  let editor: TUser;

  beforeEach(async () => {
    editor = await insertTestUser(
      db(),
      userPersonalColumns({ name: MOCK_USER_NAME }),
    );
  });

  afterEach(async () => {
    await db().delete(schema.contentDocuments);
    await db().delete(schema.users);
  });

  return () => editor;
}

async function readTestStoredContentDocument(db: TTestDb, tenantId: string) {
  const [stored] = await readTestContentDocuments(db, tenantId);

  return stored;
}

export async function insertTestContentDocumentAtRevision(
  db: TTestDb,
  tenantId: string,
  copies: TTestContentCopies,
): Promise<number> {
  await insertTestContentDocument(db, tenantId, copies);

  return (await readTestStoredContentDocument(db, tenantId))?.revision ?? 0;
}

export function useContentEditorTestDb() {
  const db = useQueryTestDb();
  const tenant = useTestTenant(db);
  const editor = useTestContentEditor(db);

  return {
    db,
    tenant,
    editor,
    readStored: (tenantId: string = tenant().id) =>
      readTestStoredContentDocument(db(), tenantId),
    storeAtRevision: (
      copies: TTestContentCopies,
      tenantId: string = tenant().id,
    ) => insertTestContentDocumentAtRevision(db(), tenantId, copies),
  };
}
