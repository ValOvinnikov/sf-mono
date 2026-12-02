import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import {
  MOCK_TRASH_CUTOFF,
  MOCK_TRASHED_AFTER_CUTOFF,
  MOCK_TRASHED_BEFORE_CUTOFF,
} from '@shinefold/db/testing/trash-expiry';

import { expireTrashedContentDocuments } from './expire-trashed-content-documents';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();
const published = buildTestContentDocument();
let otherTenantId: string;

beforeEach(async () => {
  ({ id: otherTenantId } = await insertTestTenant(db()));
});

describe(expireTrashedContentDocuments, () => {
  it('deletes documents trashed before the cutoff in every tenant', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_TRASHED_BEFORE_CUTOFF,
    });
    await insertTestContentDocument(db(), otherTenantId, {
      published,
      deletedAt: MOCK_TRASHED_BEFORE_CUTOFF,
    });

    const expiredCount = await expireTrashedContentDocuments(MOCK_TRASH_CUTOFF);

    expect(expiredCount).toBe(2);
    await expect(
      readTestContentDocuments(db(), otherTenantId),
    ).resolves.toEqual([]);
  });

  it('keeps documents trashed after the cutoff and live ones', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_TRASHED_AFTER_CUTOFF,
    });
    await insertTestContentDocument(db(), otherTenantId, { published });

    const expiredCount = await expireTrashedContentDocuments(MOCK_TRASH_CUTOFF);

    expect(expiredCount).toBe(0);
  });
});
