import * as schema from '@shinefold/db/schema';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';

export function useContentAssetTestDb() {
  const { db, tenant } = useContentDocumentTestDb();

  afterEach(async () => {
    await db().delete(schema.contentAssets);
    await db().delete(schema.users);
  });

  return { db, tenant };
}
