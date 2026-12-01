import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  readTestContentDocument,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { expireTrashedContentDocuments } from './expire-trashed-content-documents';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const published = buildTestContentDocument();
const expiryFaker = createMockFaker(84061);
const cutoff = expiryFaker.date.past();
const beforeCutoff = expiryFaker.date.past({ refDate: cutoff });
const afterCutoff = expiryFaker.date.soon({ refDate: cutoff });
let otherTenantId: string;

beforeEach(async () => {
  ({ id: otherTenantId } = await insertTestTenant(db()));
});

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(expireTrashedContentDocuments, () => {
  it('deletes documents trashed before the cutoff in every tenant', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: beforeCutoff,
    });
    await insertTestContentDocument(db(), otherTenantId, {
      published,
      deletedAt: beforeCutoff,
    });

    const expiredCount = await expireTrashedContentDocuments(cutoff);

    expect(expiredCount).toBe(2);
    await expect(
      readTestContentDocument(db(), otherTenantId),
    ).resolves.toBeUndefined();
  });

  it('keeps documents trashed after the cutoff and live ones', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: afterCutoff,
    });
    await insertTestContentDocument(db(), otherTenantId, { published });

    const expiredCount = await expireTrashedContentDocuments(cutoff);

    expect(expiredCount).toBe(0);
  });
});
