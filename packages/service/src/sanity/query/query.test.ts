import { faker } from '@faker-js/faker';
import {
  LOCALE_ISO_CODES,
  SANITY_PERSPECTIVE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { sanityImageAssetFragment } from '@shinefold/service/shared/fragments/image/image';
import { MOCK_IMAGE_FOCAL_POINT } from '@shinefold/service/testing/shared/image';
import { MOCK_ABOUT_SLUG } from '@shinefold/service/testing/shared/translated-pages-dataset';
import {
  MOCK_STORE_TENANT_ID,
  mockStoreAssetRow,
  mockStoreDocument,
  mockStoreDocumentRow,
  mockStoreTenant,
} from '@shinefold/service/testing/store/fixtures';
import { mockTenant } from '@shinefold/service/testing/tenant';
import type { IGroqBuilder } from 'groqd';

import { q, runQuery, type TSlugQueryParams } from './query';

faker.seed(6016);

const MOCK_MISSING_SLUG = faker.lorem.slug();
const SLUG_FILTER = 'slug.current == $slug';
const NO_STORE = 'no-store';
const MOCK_TAG = faker.lorem.word();
const MOCK_REVALIDATE_SECONDS = faker.number.int({ min: 60, max: 3600 });
const MOCK_NEXT = { revalidate: MOCK_REVALIDATE_SECONDS, tags: [MOCK_TAG] };
const MOCK_SLUG = faker.lorem.slug();
const MOCK_TITLE = faker.lorem.sentence();
const MOCK_CACHED_TITLE = faker.lorem.sentence();
const MOCK_DRAFT_TITLE = faker.lorem.sentence();
const MOCK_DRAFT_ONLY_SLUG = faker.lorem.slug();
const MOCK_ASSET_WIDTH = faker.number.int({ min: 1, max: 4000 });
const MOCK_ASSET_HEIGHT = faker.number.int({ min: 1, max: 4000 });

const { mockFetch, getClientMock } = vi.hoisted(() => {
  const mockFetch = vi.fn();
  const getClientMock = vi.fn(() => ({ fetch: mockFetch }));
  return { mockFetch, getClientMock };
});

vi.mock('@shinefold/service/sanity/client/client', () => ({
  getClient: getClientMock,
}));

const { NL, DE, EN } = LOCALE_ISO_CODES;

describe(runQuery, () => {
  const query = q.star.filterByType('page_post').slice(0);
  const slugQuery = q
    .parameters<TSlugQueryParams>()
    .star.filterByType('page_post')
    .filterBy(SLUG_FILTER)
    .slice(0)
    .project((sub) => ({ title: sub.field('title').notNull() }));

  beforeEach(() => {
    mockFetch.mockResolvedValue(null);
  });

  it('rejects when a non-null single-document query resolves null', async () => {
    await expect(
      runQuery(slugQuery, {
        parameters: { slug: MOCK_MISSING_SLUG },
        tenant: mockTenant(),
      }),
    ).rejects.toThrow();
  });

  it('rejects a call site that omits tenant context at compile time', async () => {
    // @ts-expect-error -- `tenant` is required on `runQuery`'s options; there is no form that silently reads the platform's project.
    await runQuery(query, {}).catch(() => {});
  });

  it('reads through the client of the given tenant', async () => {
    await runQuery(query, { tenant: mockTenant() }).catch(() => {});

    expect(getClientMock).toHaveBeenCalledWith(mockTenant());
  });

  it.each([
    {
      case: 'the request and default language',
      tenant: { locale: NL, defaultLocale: DE },
      expected: { locale: NL, defaultLocale: DE },
    },
    {
      case: 'the default language for a request without one',
      tenant: { defaultLocale: DE },
      expected: { locale: DE, defaultLocale: DE },
    },
  ])('sends $case as query params', async ({ tenant, expected }) => {
    await runQuery(query, { tenant: mockTenant(tenant) }).catch(() => {});

    const [, params, options] = mockFetch.mock.lastCall ?? [];

    expect(params).toEqual(expected);
    expect(options).toBeUndefined();
  });

  it('forwards no-store to the client fetch', async () => {
    await runQuery(query, { cache: NO_STORE, tenant: mockTenant() }).catch(
      () => {},
    );

    const [, , options] = mockFetch.mock.lastCall ?? [];

    expect(options).toEqual({ cache: NO_STORE });
  });

  it.each([
    { case: 'no perspective', tenant: mockTenant() },
    {
      case: 'the published perspective',
      tenant: mockTenant({ perspective: SANITY_PERSPECTIVE.PUBLISHED }),
    },
  ])('forwards the Data Cache options for $case', async ({ tenant }) => {
    await runQuery(query, { next: MOCK_NEXT, tenant }).catch(() => {});

    const [, , options] = mockFetch.mock.lastCall ?? [];

    expect(options).toEqual({ next: MOCK_NEXT });
  });

  describe('with a tenant that asks for drafts', () => {
    const draftTenant = mockTenant({ perspective: SANITY_PERSPECTIVE.DRAFTS });

    it('reads the drafts perspective uncached, dropping the Data Cache options', async () => {
      await runQuery(query, { next: MOCK_NEXT, tenant: draftTenant }).catch(
        () => {},
      );

      const [, , options] = mockFetch.mock.lastCall ?? [];

      expect(options).toEqual({
        perspective: SANITY_PERSPECTIVE.DRAFTS,
        cache: NO_STORE,
      });
    });
  });

  describe('with a query that declares a locale', () => {
    const localizedQuery = q
      .parameters<TSlugQueryParams & { locale: TLocaleIsoCode }>()
      .star.filterByType('page_landing')
      .filterBy(SLUG_FILTER)
      .filterBy('language == $locale')
      .slice(0)
      .project((sub) => ({ slug: sub.field('slug.current').notNull() }))
      .nullable(true);

    it('runs without the caller passing the locale', () => {
      function run() {
        return runQuery(localizedQuery, {
          parameters: { slug: MOCK_ABOUT_SLUG },
          tenant: mockTenant(),
        });
      }

      expectTypeOf(run).returns.resolves.toEqualTypeOf<{
        slug: string;
      } | null>();
    });

    it('still requires the parameters the tenant does not inject', () => {
      type TConfig =
        typeof localizedQuery extends IGroqBuilder<unknown, infer C>
          ? C
          : never;
      type TOptions = Parameters<typeof runQuery<unknown, TConfig>>[1];

      expectTypeOf<TOptions['parameters']>().toEqualTypeOf<{
        slug: string;
      }>();
    });
  });

  describe('with a store tenant', () => {
    function mockPostTenant(rows: Parameters<typeof mockStoreTenant>[0] = {}) {
      return mockStoreTenant({
        documents: [
          mockStoreDocumentRow({
            published: mockStoreDocument({
              title: MOCK_TITLE,
              slug: { current: MOCK_SLUG },
            }),
          }),
        ],
        ...rows,
      });
    }

    it('returns the parsed result of the query over its documents', async () => {
      const result = await runQuery(slugQuery, {
        parameters: { slug: MOCK_SLUG },
        tenant: mockPostTenant(),
      });

      expect(result).toEqual({ title: MOCK_TITLE });
      expect(getClientMock).not.toHaveBeenCalled();
    });

    it("resolves a dereferenced image asset from the tenant's asset rows", async () => {
      const asset = mockStoreAssetRow({
        width: MOCK_ASSET_WIDTH,
        height: MOCK_ASSET_HEIGHT,
        focalPoint: MOCK_IMAGE_FOCAL_POINT,
      });
      const heroAssetQuery = q.star
        .filterByType('page_post')
        .slice(0)
        .project((sub) => ({
          asset: sub
            .field('heroImage.asset')
            .deref()
            .project((assetSub) => ({
              ...sanityImageAssetFragment,
              url: assetSub.field('url').notNull(),
            }))
            .notNull(),
        }));
      const tenant = mockStoreTenant({
        documents: [
          mockStoreDocumentRow({
            published: mockStoreDocument({
              heroImage: { asset: { _ref: asset.id } },
            }),
          }),
        ],
        assets: [asset],
      });

      const result = await runQuery(heroAssetQuery, { tenant });

      expect(result).toEqual({
        asset: {
          _id: asset.id,
          _updatedAt: asset.updatedAt.toISOString(),
          url: asset.url,
          metadata: {
            lqip: asset.blurPlaceholder,
            dimensions: {
              width: MOCK_ASSET_WIDTH,
              height: MOCK_ASSET_HEIGHT,
              aspectRatio: MOCK_ASSET_WIDTH / MOCK_ASSET_HEIGHT,
            },
            focalPoint: MOCK_IMAGE_FOCAL_POINT,
          },
        },
      });
    });

    describe('with a post among its documents', () => {
      let tenant: ReturnType<typeof mockStoreTenant>;

      beforeEach(() => {
        tenant = mockPostTenant();
      });

      it('caches the result under the loader tags and period, keyed by tenant id', async () => {
        await runQuery(slugQuery, {
          parameters: { slug: MOCK_SLUG },
          next: MOCK_NEXT,
          tenant,
        });

        const [, key, options] =
          vi.mocked(tenant.documentSource.cacheQuery).mock.lastCall ?? [];

        expect(key).toEqual([
          MOCK_STORE_TENANT_ID,
          slugQuery.query,
          JSON.stringify({ locale: EN, defaultLocale: EN, slug: MOCK_SLUG }),
        ]);
        expect(options).toEqual(MOCK_NEXT);
      });

      it('does not load the documents on a Data Cache hit', async () => {
        vi.mocked(tenant.documentSource.cacheQuery).mockImplementation(() =>
          Promise.resolve({ title: MOCK_CACHED_TITLE }),
        );

        const result = await runQuery(slugQuery, {
          parameters: { slug: MOCK_SLUG },
          next: MOCK_NEXT,
          tenant,
        });

        expect(result).toEqual({ title: MOCK_CACHED_TITLE });
        expect(tenant.documentSource.load).not.toHaveBeenCalled();
      });

      it.each([
        { case: 'asks for no-store', cacheOptions: { cache: NO_STORE } },
        {
          case: 'revalidates on every read',
          cacheOptions: { next: { revalidate: 0 } },
        },
      ] as const)(
        'evaluates outside the Data Cache when the caller $case',
        async ({ cacheOptions }) => {
          await runQuery(slugQuery, {
            parameters: { slug: MOCK_SLUG },
            ...cacheOptions,
            tenant,
          });

          expect(tenant.documentSource.cacheQuery).not.toHaveBeenCalled();
          expect(tenant.documentSource.load).toHaveBeenCalled();
        },
      );
    });

    describe('read with the drafts perspective', () => {
      const nullableSlugQuery = slugQuery.nullable(true);

      function mockDraftTenant(
        rows: Parameters<typeof mockStoreTenant>[0] = {},
      ) {
        return {
          ...mockPostTenant(rows),
          perspective: SANITY_PERSPECTIVE.DRAFTS,
        };
      }

      function draftOnlyRow() {
        return mockStoreDocumentRow({
          draft: mockStoreDocument({
            title: MOCK_DRAFT_TITLE,
            slug: { current: MOCK_DRAFT_ONLY_SLUG },
          }),
          published: null,
        });
      }

      it('returns the draft copy of a document that has one', async () => {
        const tenant = mockDraftTenant({
          documents: [
            mockStoreDocumentRow({
              draft: mockStoreDocument({
                title: MOCK_DRAFT_TITLE,
                slug: { current: MOCK_SLUG },
              }),
            }),
          ],
        });

        const result = await runQuery(slugQuery, {
          parameters: { slug: MOCK_SLUG },
          tenant,
        });

        expect(result).toEqual({ title: MOCK_DRAFT_TITLE });
      });

      it('returns the published copy of a document with no draft', async () => {
        const result = await runQuery(slugQuery, {
          parameters: { slug: MOCK_SLUG },
          tenant: mockDraftTenant(),
        });

        expect(result).toEqual({ title: MOCK_TITLE });
      });

      it('sees a document that exists only as a draft', async () => {
        const result = await runQuery(nullableSlugQuery, {
          parameters: { slug: MOCK_DRAFT_ONLY_SLUG },
          tenant: mockDraftTenant({ documents: [draftOnlyRow()] }),
        });

        expect(result).toEqual({ title: MOCK_DRAFT_TITLE });
      });

      it('hides a draft-only document from a published read', async () => {
        const result = await runQuery(nullableSlugQuery, {
          parameters: { slug: MOCK_DRAFT_ONLY_SLUG },
          tenant: mockPostTenant({ documents: [draftOnlyRow()] }),
        });

        expect(result).toBeNull();
      });

      it('evaluates outside the Data Cache, loading the draft copies', async () => {
        const tenant = mockDraftTenant();

        await runQuery(slugQuery, {
          parameters: { slug: MOCK_SLUG },
          next: MOCK_NEXT,
          tenant,
        });

        expect(tenant.documentSource.cacheQuery).not.toHaveBeenCalled();
        expect(tenant.documentSource.load).toHaveBeenCalledExactlyOnceWith(
          true,
        );
      });
    });
  });
});
