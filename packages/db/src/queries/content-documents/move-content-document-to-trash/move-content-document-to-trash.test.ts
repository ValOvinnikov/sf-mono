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

import { moveContentDocumentToTrash } from './move-content-document-to-trash';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const published = buildTestContentDocument();
let userId: string;

beforeEach(async () => {
  ({ id: userId } = await insertTestUser(db()));
});

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

describe(moveContentDocumentToTrash, () => {
  it('trashes a published document by its deleter and raises the content version', async () => {
    await insertTestContentDocument(db(), tenant().id, { published });

    const result = await moveContentDocumentToTrash(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      userId,
    );

    const [stored] = await readTestContentDocuments(db(), tenant().id);
    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(result).toEqual(
      okResult({ type: MOCK_CONTENT_DOCUMENT_TYPE, published }),
    );
    expect(stored?.deletedBy).toBe(userId);
    expect(stored?.deletedAt).toBeInstanceOf(Date);
    expect(stored?.revision).toBe(2);
    expect(contentVersion).toBe(tenant().contentVersion + 1);
    await expect(
      listContentDocuments(tenant().id, CONTENT_COPY.DRAFT),
    ).resolves.toEqual([]);
  });

  it('leaves the content version of a draft-only document unchanged', async () => {
    await insertTestContentDocument(db(), tenant().id, { draft: published });

    const result = await moveContentDocumentToTrash(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      userId,
    );

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(result).toEqual(
      okResult({ type: MOCK_CONTENT_DOCUMENT_TYPE, published: undefined }),
    );
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('refuses a document already in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await moveContentDocumentToTrash(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      userId,
    );

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(result).toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('refuses another tenant’s document', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, { published });

    const result = await moveContentDocumentToTrash(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      userId,
    );

    const [stored] = await readTestContentDocuments(db(), otherTenantId);
    const own = await readTestTenant(db(), tenant().id);
    const other = await readTestTenant(db(), otherTenantId);
    expect(result).toEqual(errorResult(ERROR_CODE.DB_NOT_FOUND));
    expect(stored?.deletedAt).toBeNull();
    expect(own.contentVersion).toBe(tenant().contentVersion);
    expect(other.contentVersion).toBe(tenant().contentVersion);
  });
});
