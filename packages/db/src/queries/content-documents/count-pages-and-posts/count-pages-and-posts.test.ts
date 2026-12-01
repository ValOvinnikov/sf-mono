import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  insertTestPagesAndPosts,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { countPagesAndPosts } from './count-pages-and-posts';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(countPagesAndPosts, () => {
  it('counts every language’s pages and posts, not shared or trashed documents', async () => {
    const { livePageAndPostCount } = await insertTestPagesAndPosts(
      db(),
      tenant().id,
    );

    expect(await countPagesAndPosts(tenant().id)).toBe(livePageAndPostCount);
  });

  it('counts a page again once it is restored from the trash', async () => {
    const { livePageAndPostCount, trashedPageId } =
      await insertTestPagesAndPosts(db(), tenant().id);

    await db()
      .update(schema.contentDocuments)
      .set({ deletedAt: null })
      .where(eq(schema.contentDocuments.id, trashedPageId));

    expect(await countPagesAndPosts(tenant().id)).toBe(
      livePageAndPostCount + 1,
    );
  });

  it('does not count a tenant’s redirects', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({ _type: 'redirect' }),
    });

    expect(await countPagesAndPosts(tenant().id)).toBe(0);
  });

  it('counts none of another tenant’s pages and posts', async () => {
    await insertTestPagesAndPosts(db(), tenant().id);
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(await countPagesAndPosts(otherTenantId)).toBe(0);
  });
});
