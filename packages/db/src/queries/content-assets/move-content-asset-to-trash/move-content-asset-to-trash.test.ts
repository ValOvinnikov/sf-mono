import { CONTENT_ASSET_TRASH_REFUSAL } from '@shinefold/db/constants';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestReferrer } from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { errorResult, okResult } from '@shinefold/utils';

import { moveContentAssetToTrash } from './move-content-asset-to-trash';

vi.mock('@shinefold/db/client');

const { db, tenant, editor } = useContentAssetTestDb();

const NOT_FOUND = errorResult({
  reason: CONTENT_ASSET_TRASH_REFUSAL.NOT_FOUND,
});
let assetId: string;

beforeEach(async () => {
  ({ id: assetId } = await insertTestContentAsset(db(), tenant().id, {
    updatedAt: MOCK_EARLIER_CREATED_AT,
  }));
});

async function readStored(tenantId = tenant().id) {
  const [stored] = await readTestContentAssets(db(), tenantId);

  return stored;
}

describe(moveContentAssetToTrash, () => {
  it('trashes an unused image by its deleter and keeps its file’s change time', async () => {
    const result = await moveContentAssetToTrash(
      tenant().id,
      assetId,
      editor().id,
    );

    const stored = await readStored();
    expect(result).toEqual(okResult(undefined));
    expect(stored?.deletedBy).toBe(editor().id);
    expect(stored?.deletedAt).toBeInstanceOf(Date);
    expect(stored?.updatedAt).toEqual(MOCK_EARLIER_CREATED_AT);
  });

  it('refuses an image in use with how many documents use it, and leaves it untouched', async () => {
    for (const toIds of [
      { publishedToIds: [assetId] },
      { draftToIds: [assetId] },
    ]) {
      await insertTestReferrer(db(), tenant().id, {
        id: crypto.randomUUID(),
        ...toIds,
      });
    }

    const result = await moveContentAssetToTrash(
      tenant().id,
      assetId,
      editor().id,
    );

    const stored = await readStored();
    expect(result).toEqual(
      errorResult({ reason: CONTENT_ASSET_TRASH_REFUSAL.IN_USE, useCount: 2 }),
    );
    expect(stored?.deletedAt).toBeNull();
    expect(stored?.deletedBy).toBeNull();
  });

  it('trashes an image used only by a document in the trash', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: crypto.randomUUID(),
      publishedToIds: [assetId],
      deletedAt: MOCK_DELETED_AT,
    });

    const result = await moveContentAssetToTrash(
      tenant().id,
      assetId,
      editor().id,
    );

    expect(result).toEqual(okResult(undefined));
  });

  it('refuses an image already in the trash', async () => {
    await moveContentAssetToTrash(tenant().id, assetId, editor().id);

    await expect(
      moveContentAssetToTrash(tenant().id, assetId, editor().id),
    ).resolves.toEqual(NOT_FOUND);
  });

  it('refuses another tenant’s image', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    const result = await moveContentAssetToTrash(
      otherTenantId,
      assetId,
      editor().id,
    );

    expect(result).toEqual(NOT_FOUND);
    expect((await readStored())?.deletedAt).toBeNull();
  });
});
