import { ERROR_CODE } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { listContentDocuments } from '@shinefold/db/queries/content-documents/list-content-documents';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { errorResult, okResult } from '@shinefold/utils';

import { restoreContentDocument } from './restore-content-document';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const draft = buildTestContentDocument();
const published = buildTestContentDocument();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

describe(restoreContentDocument, () => {
  it('lists the document again with its copies unchanged', async () => {
    const { id: userId } = await insertTestUser(db());
    await insertTestContentDocument(db(), tenant().id, {
      draft,
      published,
      deletedAt: MOCK_DELETED_AT,
      deletedBy: userId,
    });

    await restoreContentDocument(tenant().id, MOCK_CONTENT_DOCUMENT_ID);

    const [stored] = await readTestContentDocuments(db(), tenant().id);
    expect(stored).toMatchObject({
      draft,
      published,
      deletedAt: null,
      deletedBy: null,
      revision: 2,
    });
    await expect(
      listContentDocuments(tenant().id, CONTENT_COPY.PUBLISHED),
    ).resolves.toHaveLength(1);
  });

  it('returns the published copy and raises the content version', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await restoreContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(result).toEqual(
      okResult({ type: MOCK_CONTENT_DOCUMENT_TYPE, published }),
    );
    expect(contentVersion).toBe(tenant().contentVersion + 1);
  });

  it('leaves the content version of a draft-only document unchanged', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft,
      deletedAt: MOCK_DELETED_AT,
    });

    await restoreContentDocument(tenant().id, MOCK_CONTENT_DOCUMENT_ID);

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('refuses a document outside the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, { published });

    const result = await restoreContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    const [stored] = await readTestContentDocuments(db(), tenant().id);
    expect(result).toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    expect(stored?.revision).toBe(1);
  });

  it('refuses another tenant’s document in the trash', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await restoreContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    const [stored] = await readTestContentDocuments(db(), otherTenantId);
    const other = await readTestTenant(db(), otherTenantId);
    expect(result).toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    expect(stored?.deletedAt).toEqual(MOCK_DELETED_AT);
    expect(other.contentVersion).toBe(tenant().contentVersion);
  });
});
