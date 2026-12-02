import { faker } from '@faker-js/faker';
import { buildQaFixtureDocuments } from '@shinefold/config';
import { QA_FIXTURE } from '@shinefold/config/constants';
import { PLACEHOLDER_ASSET_IDS } from '@shinefold/db/queries/content-assets/starter-placeholder-assets';
import * as schema from '@shinefold/db/schema';
import { readTestContentAssets } from '@shinefold/db/testing/content-assets/fixtures';
import { readTestContentDocuments } from '@shinefold/db/testing/content-documents/fixtures';
import { firstRowOrThrow } from '@shinefold/db/testing/first-row-or-throw';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  MOCK_POSTGRES_CONTENT_STORE,
  MOCK_SANITY_CONTENT_STORE,
} from '@shinefold/db/testing/tenants/content-store';
import {
  readTestContentVersion,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id/collect-reference-ids';
import { and, eq } from 'drizzle-orm';

import { seedQaTenant } from './seed-qa-tenant';

vi.mock('@shinefold/db/client');

faker.seed(8349);

const MOCK_PUBLISHED_AT = faker.date.past().toISOString();
const MOCK_EDITED_TITLE = faker.lorem.sentence();
const MOCK_FIXTURE = QA_FIXTURE.GROWTH_EN;
const PLACEHOLDER_IMAGE_COUNT = Object.keys(PLACEHOLDER_ASSET_IDS).length;

const db = useQueryTestDb();
const tenant = useTestTenant(db, MOCK_POSTGRES_CONTENT_STORE);
const sanityTenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.contentAssets);
});

function seed(seededTenant = tenant()) {
  return seedQaTenant({
    tenant: seededTenant,
    fixture: MOCK_FIXTURE,
    publishedAt: MOCK_PUBLISHED_AT,
  });
}

function byId<T extends { id: string }>(a: T, b: T): number {
  return a.id < b.id ? -1 : 1;
}

async function readSeededDocuments() {
  const rows = await readTestContentDocuments(db(), tenant().id);

  return rows
    .map(({ id, type, draft, published }) => ({ id, type, draft, published }))
    .sort(byId);
}

describe(seedQaTenant, () => {
  describe('for a tenant on Postgres', () => {
    beforeEach(async () => {
      await seed();
    });

    it('leaves the fixture’s document ids and types as published copies with no drafts', async () => {
      const expected = buildQaFixtureDocuments({
        fixture: MOCK_FIXTURE,
        publishedAt: MOCK_PUBLISHED_AT,
        placeholderImages: PLACEHOLDER_ASSET_IDS,
      })
        .map(({ _id, _type }) => ({ id: _id, type: _type, draft: null }))
        .sort(byId);

      const seeded = (await readSeededDocuments()).map(
        ({ id, type, draft }) => ({ id, type, draft }),
      );
      expect(seeded).toEqual(expected);
    });

    it('records each placeholder image the fixture refers to as an asset', async () => {
      const referencedIds = new Set(
        (await readSeededDocuments()).flatMap(({ published }) =>
          collectReferenceIds(published),
        ),
      );

      const assets = await readTestContentAssets(db(), tenant().id);
      expect(assets).toHaveLength(PLACEHOLDER_IMAGE_COUNT);
      expect(assets.every(({ id }) => referencedIds.has(id))).toBe(true);
    });

    it('leaves the same documents and assets when run again', async () => {
      const first = await readSeededDocuments();

      await seed();

      expect(await readSeededDocuments()).toEqual(first);
      expect(await readTestContentAssets(db(), tenant().id)).toHaveLength(
        PLACEHOLDER_IMAGE_COUNT,
      );
    });

    it('restores a fixture document edited since the last seed', async () => {
      const documents = await readSeededDocuments();
      const { id, type, published } = firstRowOrThrow(
        documents,
        'seeded documents',
      );
      const edited = {
        ...published,
        _id: id,
        _type: type,
        title: MOCK_EDITED_TITLE,
      };
      await db()
        .update(schema.contentDocuments)
        .set({ published: edited, draft: edited })
        .where(
          and(
            eq(schema.contentDocuments.tenantId, tenant().id),
            eq(schema.contentDocuments.id, id),
          ),
        );

      await seed();

      expect(await readSeededDocuments()).toEqual(documents);
    });

    it('raises the tenant’s content version', async () => {
      expect(await readTestContentVersion(db(), tenant().id)).toBe(
        MOCK_POSTGRES_CONTENT_STORE.contentVersion + 1,
      );
    });
  });

  it('refuses a tenant on Sanity and writes nothing', async () => {
    await expect(seed(sanityTenant())).rejects.toThrow(
      MOCK_SANITY_CONTENT_STORE.contentSource,
    );

    expect(
      await readTestContentDocuments(db(), sanityTenant().id),
    ).toHaveLength(0);
    expect(await readTestContentAssets(db(), sanityTenant().id)).toHaveLength(
      0,
    );
    expect(await readTestContentVersion(db(), sanityTenant().id)).toBe(
      MOCK_SANITY_CONTENT_STORE.contentVersion,
    );
  });
});
