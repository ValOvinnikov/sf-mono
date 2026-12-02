import { faker } from '@faker-js/faker';
import { CONTENT_CEILING } from '@shinefold/config/constants';
import { countPagesAndPosts } from '@shinefold/db/queries/content-documents/count-pages-and-posts';
import * as schema from '@shinefold/db/schema';
import type { TContentDocumentRow } from '@shinefold/db/schema/content-documents';
import {
  insertTestPagesAndPosts,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import {
  readTestContentVersion,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { isNotNull } from 'drizzle-orm';

import {
  fillToContentCeiling,
  removeContentCeilingFill,
} from './content-ceiling-fill';
import type { TQaTenant } from './resolve-qa-tenant';
import { insertTestQaTenant } from './testing/qa-tenant';

vi.mock('@shinefold/db/client');

faker.seed(8407);

const MOCK_OWNER_EMAIL = faker.internet.email().toLowerCase();

const db = useQueryTestDb();
const tenant = useTestTenant(db, MOCK_POSTGRES_CONTENT_STORE);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

function byId<T extends { id: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.id.localeCompare(b.id));
}

describe(fillToContentCeiling, () => {
  let qaTenant: TQaTenant;
  let before: TContentDocumentRow[];
  let versionBefore: number;

  beforeEach(async () => {
    qaTenant = await insertTestQaTenant(db(), tenant(), MOCK_OWNER_EMAIL);
    await insertTestPagesAndPosts(db(), tenant().id);
    before = await readTestContentDocuments(db(), tenant().id);
    versionBefore = await readTestContentVersion(db(), tenant().id);

    await fillToContentCeiling(qaTenant);
  });

  it('brings the pages and posts up to the content ceiling', async () => {
    expect(await countPagesAndPosts(tenant().id)).toBe(CONTENT_CEILING);
  });

  it('adds drafts only', async () => {
    const published = await db()
      .select({ id: schema.contentDocuments.id })
      .from(schema.contentDocuments)
      .where(isNotNull(schema.contentDocuments.published));

    expect(byId(published)).toEqual(
      byId(
        before.filter(({ published: copy }) => copy).map(({ id }) => ({ id })),
      ),
    );
  });

  it('adds nothing to a site already at the ceiling', async () => {
    expect(await fillToContentCeiling(qaTenant)).toBe(0);
  });

  it("raises the site's content version", async () => {
    expect(await readTestContentVersion(db(), tenant().id)).toBeGreaterThan(
      versionBefore,
    );
  });

  describe(removeContentCeilingFill, () => {
    it("removes the filled documents and leaves the site's other content as before", async () => {
      await removeContentCeilingFill(tenant().id);

      expect(byId(await readTestContentDocuments(db(), tenant().id))).toEqual(
        byId(before),
      );
    });
  });
});
