import { CONTENT_SOURCE, TENANT_STATUS } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestPagesAndPosts } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';

import { countPagesAndPostsPerTenant } from './count-pages-and-posts-per-tenant';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.tenants);
});

describe(countPagesAndPostsPerTenant, () => {
  it('lists each active Postgres tenant once, with zero for one without pages', async () => {
    const counted = await insertTestTenant(db(), {
      contentSource: CONTENT_SOURCE.POSTGRES,
    });
    const empty = await insertTestTenant(db(), {
      contentSource: CONTENT_SOURCE.POSTGRES,
    });
    const { livePageAndPostCount } = await insertTestPagesAndPosts(
      db(),
      counted.id,
    );

    const counts = await countPagesAndPostsPerTenant();

    expect(counts).toHaveLength(2);
    expect(counts).toEqual(
      expect.arrayContaining([
        { tenantId: counted.id, documentCount: livePageAndPostCount },
        { tenantId: empty.id, documentCount: 0 },
      ]),
    );
  });

  it('leaves out Sanity and archived tenants', async () => {
    const sanity = await insertTestTenant(db(), {
      contentSource: CONTENT_SOURCE.SANITY,
    });
    const archived = await insertTestTenant(db(), {
      contentSource: CONTENT_SOURCE.POSTGRES,
      status: TENANT_STATUS.ARCHIVED,
    });
    await insertTestPagesAndPosts(db(), sanity.id);
    await insertTestPagesAndPosts(db(), archived.id);

    expect(await countPagesAndPostsPerTenant()).toEqual([]);
  });
});
