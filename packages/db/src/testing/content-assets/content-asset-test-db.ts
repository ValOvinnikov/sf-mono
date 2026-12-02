import * as schema from '@shinefold/db/schema';
import { useContentEditorTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';

export function useContentAssetTestDb() {
  const { db, tenant, editor } = useContentEditorTestDb();

  afterEach(async () => {
    await db().delete(schema.contentAssets);
  });

  return { db, tenant, editor };
}
