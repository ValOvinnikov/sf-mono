import {
  LOCALE_ISO_CODES,
  MEDIA_SORT,
  MEDIA_USAGE,
} from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  MOCK_ALT_TEXT,
  MOCK_ALT_TEXT_SEARCH,
  MOCK_SUGGESTED_ALT_LOCALES,
} from '@shinefold/db/testing/content-assets/alt-text-fixtures';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
  MOCK_FOCAL_POINT,
  MOCK_MEDIA_FIRST_PAGE,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestReferrer } from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { sql } from 'drizzle-orm';

import {
  listContentAssetsPage,
  type TContentAssetsPageRequest,
} from './list-content-assets-page';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

async function listIds(request: Partial<TContentAssetsPageRequest> = {}) {
  const { rows } = await listContentAssetsPage(tenant().id, {
    ...MOCK_MEDIA_FIRST_PAGE,
    ...request,
  });

  return rows.map(({ id }) => id);
}

async function listUsage(request: Partial<TContentAssetsPageRequest>) {
  const { rows, total } = await listContentAssetsPage(tenant().id, {
    ...MOCK_MEDIA_FIRST_PAGE,
    ...request,
  });

  return { rows: rows.map(({ id, isUsed }) => ({ id, isUsed })), total };
}

describe(listContentAssetsPage, () => {
  it('returns each image’s Media details and nothing else', async () => {
    const asset = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_ALT_TEXT,
      altSuggestedLocales: MOCK_SUGGESTED_ALT_LOCALES,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
    });

    const page = await listContentAssetsPage(
      tenant().id,
      MOCK_MEDIA_FIRST_PAGE,
    );

    expect(page).toEqual({
      rows: [
        {
          id: asset.id,
          url: asset.url,
          mediaType: asset.mediaType,
          sizeBytes: asset.sizeBytes,
          width: asset.width,
          height: asset.height,
          blurPlaceholder: asset.blurPlaceholder,
          originalFilename: asset.originalFilename,
          focalX: asset.focalX,
          focalY: asset.focalY,
          altText: asset.altText,
          altSuggestedLocales: asset.altSuggestedLocales,
          isUsed: false,
        },
      ],
      total: 1,
    });
  });

  it('leaves out the trash and another tenant’s images', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentAsset(db(), otherTenantId);
    await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      listContentAssetsPage(tenant().id, MOCK_MEDIA_FIRST_PAGE),
    ).resolves.toEqual({ rows: [], total: 0 });
  });

  describe('searching', () => {
    it('finds an image by part of its filename, in any case', async () => {
      const { id } = await insertTestContentAsset(db(), tenant().id, {
        originalFilename: 'Harbour-Lighthouse.jpg',
      });
      await insertTestContentAsset(db(), tenant().id, {
        originalFilename: 'meadow.png',
      });

      await expect(
        listIds({ search: ` ${MOCK_ALT_TEXT_SEARCH} ` }),
      ).resolves.toEqual([id]);
    });

    it('finds an image by part of the alt text in any of its languages', async () => {
      const { id } = await insertTestContentAsset(db(), tenant().id, {
        altText: {
          [LOCALE_ISO_CODES.EN]: 'A harbour at dusk',
          [LOCALE_ISO_CODES.NL]: `Een ${MOCK_ALT_TEXT_SEARCH} in de schemering`,
        },
      });
      await insertTestContentAsset(db(), tenant().id);

      await expect(listIds({ search: MOCK_ALT_TEXT_SEARCH })).resolves.toEqual([
        id,
      ]);
    });

    it('still searches when an image’s alt text is not a language map', async () => {
      const { id } = await insertTestContentAsset(db(), tenant().id, {
        originalFilename: `${MOCK_ALT_TEXT_SEARCH}.jpg`,
      });
      await db()
        .update(schema.contentAssets)
        .set({ altText: sql`'"${sql.raw(MOCK_ALT_TEXT_SEARCH)}"'::jsonb` });

      await expect(listIds({ search: MOCK_ALT_TEXT_SEARCH })).resolves.toEqual([
        id,
      ]);
    });

    it('counts only the images the search finds', async () => {
      await insertTestContentAsset(db(), tenant().id);

      await expect(
        listContentAssetsPage(tenant().id, {
          ...MOCK_MEDIA_FIRST_PAGE,
          search: MOCK_ALT_TEXT_SEARCH,
        }),
      ).resolves.toEqual({ rows: [], total: 0 });
    });
  });

  describe('sorting', () => {
    let oldestLargest: string;
    let newestNamedFirst: string;
    let middle: string;

    beforeEach(async () => {
      ({ id: oldestLargest } = await insertTestContentAsset(db(), tenant().id, {
        originalFilename: 'zebra.jpg',
        sizeBytes: 3000,
        createdAt: MOCK_EARLIER_CREATED_AT,
      }));
      ({ id: middle } = await insertTestContentAsset(db(), tenant().id, {
        originalFilename: 'Meadow.jpg',
        sizeBytes: 1000,
        createdAt: new Date(
          (MOCK_EARLIER_CREATED_AT.getTime() + MOCK_NOW.getTime()) / 2,
        ),
      }));
      ({ id: newestNamedFirst } = await insertTestContentAsset(
        db(),
        tenant().id,
        {
          originalFilename: 'apple.jpg',
          sizeBytes: 2000,
          createdAt: MOCK_NOW,
        },
      ));
    });

    it('puts the newest first', async () => {
      await expect(listIds({ sort: MEDIA_SORT.NEWEST })).resolves.toEqual([
        newestNamedFirst,
        middle,
        oldestLargest,
      ]);
    });

    it('puts the oldest first', async () => {
      await expect(listIds({ sort: MEDIA_SORT.OLDEST })).resolves.toEqual([
        oldestLargest,
        middle,
        newestNamedFirst,
      ]);
    });

    it('orders by filename, ignoring case', async () => {
      await expect(listIds({ sort: MEDIA_SORT.NAME })).resolves.toEqual([
        newestNamedFirst,
        middle,
        oldestLargest,
      ]);
    });

    it('puts the largest first', async () => {
      await expect(listIds({ sort: MEDIA_SORT.LARGEST })).resolves.toEqual([
        oldestLargest,
        newestNamedFirst,
        middle,
      ]);
    });

    it('returns the requested page with the total of every page', async () => {
      const page = await listContentAssetsPage(tenant().id, {
        ...MOCK_MEDIA_FIRST_PAGE,
        sort: MEDIA_SORT.OLDEST,
        page: 2,
        pageSize: 2,
      });

      expect(page.rows.map(({ id }) => id)).toEqual([newestNamedFirst]);
      expect(page.total).toBe(3);
    });
  });

  describe('narrowing by use', () => {
    let usedByDraft: string;
    let usedByPublished: string;
    let usedOnlyFromTrash: string;
    let unused: string;

    beforeEach(async () => {
      ({ id: usedByDraft } = await insertTestContentAsset(db(), tenant().id, {
        originalFilename: `${MOCK_ALT_TEXT_SEARCH}-draft.jpg`,
        createdAt: MOCK_EARLIER_CREATED_AT,
      }));
      ({ id: usedByPublished } = await insertTestContentAsset(
        db(),
        tenant().id,
        { createdAt: MOCK_NOW },
      ));
      ({ id: usedOnlyFromTrash } = await insertTestContentAsset(
        db(),
        tenant().id,
        {
          originalFilename: `${MOCK_ALT_TEXT_SEARCH}-trash.jpg`,
          createdAt: MOCK_EARLIER_CREATED_AT,
        },
      ));
      ({ id: unused } = await insertTestContentAsset(db(), tenant().id, {
        createdAt: MOCK_NOW,
      }));
      await insertTestReferrer(db(), tenant().id, {
        id: crypto.randomUUID(),
        draftToIds: [usedByDraft],
      });
      await insertTestReferrer(db(), tenant().id, {
        id: crypto.randomUUID(),
        publishedToIds: [usedByPublished],
      });
      await insertTestReferrer(db(), tenant().id, {
        id: crypto.randomUUID(),
        publishedToIds: [usedOnlyFromTrash],
        deletedAt: MOCK_DELETED_AT,
      });
    });

    it('holds only images no live document uses, counting only those', async () => {
      await expect(listUsage({ usage: MEDIA_USAGE.UNUSED })).resolves.toEqual({
        rows: [
          { id: unused, isUsed: false },
          { id: usedOnlyFromTrash, isUsed: false },
        ],
        total: 2,
      });
    });

    it('holds only images a live document uses, counting only those', async () => {
      await expect(listUsage({ usage: MEDIA_USAGE.USED })).resolves.toEqual({
        rows: [
          { id: usedByPublished, isUsed: true },
          { id: usedByDraft, isUsed: true },
        ],
        total: 2,
      });
    });

    it('holds every image and says which are used when not narrowed', async () => {
      await expect(listUsage({ usage: MEDIA_USAGE.ALL })).resolves.toEqual({
        rows: expect.arrayContaining([
          { id: usedByDraft, isUsed: true },
          { id: usedByPublished, isUsed: true },
          { id: usedOnlyFromTrash, isUsed: false },
          { id: unused, isUsed: false },
        ]),
        total: 4,
      });
    });

    it('combines with search and sort', async () => {
      await expect(
        listIds({
          search: MOCK_ALT_TEXT_SEARCH,
          sort: MEDIA_SORT.NAME,
          usage: MEDIA_USAGE.UNUSED,
        }),
      ).resolves.toEqual([usedOnlyFromTrash]);
      await expect(
        listIds({ search: MOCK_ALT_TEXT_SEARCH, usage: MEDIA_USAGE.USED }),
      ).resolves.toEqual([usedByDraft]);
    });
  });
});
