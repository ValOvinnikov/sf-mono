import * as schema from '@shinefold/db/schema';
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
