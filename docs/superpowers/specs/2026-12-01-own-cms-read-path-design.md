# Own CMS: read path design

The design behind epic #8340, "the public site reads content from Postgres". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the store it reads from is `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`.

## The rule

A tenant whose `content_source` is `POSTGRES` is served by the same GROQ queries as a Sanity tenant. The queries run over that tenant's documents, loaded from Postgres, instead of being sent to Sanity. Nothing above `runQuery` changes: loaders, transformers, view-models and the components that render them are shared by both sources.

A tenant on `SANITY` behaves exactly as it does today: same requests, same cache tags, same image URLs. The cutover epic removes the Sanity branch; until then both run side by side.

## The tenant content context

Every service loader takes a tenant content context. It has two shapes:

| Shape  | Carries                                                                                        | Built from                                               |
| ------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Sanity | `projectId`, `dataset`, `token`, locale fields, `perspective` (today's `TTenantSanityContext`) | `toTenantSanityCredentials(row)` or the platform project |
| Store  | `tenantId`, locale fields, `perspective`, and a document source                                | A tenant row on `POSTGRES`                               |

- **The shapes are told apart structurally**, by the presence of the document source, not by a `CONTENT_SOURCE` value. `CONTENT_SOURCE` lives in `@shinefold/db`, which `@shinefold/service` may not import; a structural union keeps it there.
- **The cache scope** is the string every cache tag is prefixed with: the project id for a Sanity context (unchanged: `t:<projectId>:<tag>`), the tenant id for a store context (`t:<tenantId>:<tag>`). `isr()` reads it from the context, so no loader knows which source it serves.
- **The context never reaches a client component.** The store shape holds functions; only plain strings derived from it (an image base URL, an image URL) cross the server/client boundary.
- `apps/web`'s request context keeps its field name `sanityContext` until the cutover epic renames it; renaming it now would touch some forty files for no behaviour.

## How the document source is supplied

`@shinefold/service` may not import `@shinefold/db`, and `apps/web` may not run GROQ. The split:

| Concern                                                  | Owner                |
| -------------------------------------------------------- | -------------------- |
| Reading rows (documents, assets, content version)        | `@shinefold/db`      |
| Choosing the tenant's source, holding document sets warm | `apps/web`           |
| Turning rows into the documents queries expect           | `@shinefold/service` |
| Evaluating GROQ (`groq-js`)                              | `@shinefold/service` |
| Caching a query result under its tags (`unstable_cache`) | `apps/web`, injected |

The store context's document source is an object `apps/web` builds per request:

- `load()` resolves the tenant's rows (published documents, assets, and for a draft read the draft copies) as plain values whose types `@shinefold/service` declares; `apps/web` maps `@shinefold/db` rows onto them.
- `cacheQuery(run, key, options)` wraps a query run in Next's Data Cache. `apps/web` passes `unstable_cache`, the repo's existing primitive; `@shinefold/service` never imports `next`.

`runQuery` dispatches on the context:

- Sanity: unchanged — `getClient(tenant).fetch(builder.query, params, fetchOptions)`, then `builder.parse`.
- Store, published: `cacheQuery(() => evaluate(builder.query, dataset, params), [scope, contentVersion, query, params], { tags, revalidate })`, then `builder.parse`. The dataset is built only inside `run`, so a Data Cache hit never loads documents.
- Store, draft: evaluate directly, with no Data Cache. A draft read is never cached, as today.

`groq-js` moves from `devDependencies` to `dependencies` of `packages/service`; the test helper in `src/testing/shared/groq.ts` keeps using it.

## Caching and keeping documents warm

Three layers, outermost first:

1. **The rendered page** (ISR), purged by tag and by path exactly as today. Because store query results go through `unstable_cache` with the same tags a Sanity `fetch` carries, the page collects the same tags, so `revalidateTag` purges it the same way. The ticket that adds the injected cache confirms this against Next 16 before building on it.
2. **The query result** (Data Cache), keyed by cache scope, content version, query text and parameters, tagged and timed by the loader's `isr()` options. Results are small (well under the 2 MB Data Cache item limit); a whole document set is not, which is why the set is never put in the Data Cache.
3. **The document set**, held in process memory by `apps/web`:
   - Keyed by `tenantId` and `content_version`. A publish raises the version, so the next render that misses the outer layers loads the new set; the stale set ages out.
   - Bounded by total size, least recently used dropped first. The bound is a tuned constant with a one-line rationale; 128 MB is the starting value (about 18 sites of 1,000 posts, or hundreds of small ones).
   - Loaded at most once per request (`React.cache`) and at most once per instance per version (an in-flight load is shared, not repeated).
   - Draft sets are never kept across requests: a draft save does not raise the version.

**The version is read fresh.** The request-context path loads the tenant row uncached each request, so its version is current. Paths that resolve the tenant through the host cache (`resolveTenant`, cached under `TENANT_BY_HOST_CACHE_TAG`) read the version with the store's version read instead of trusting the cached row; otherwise a publish would serve the old set until the host cache expired.

| Event                   | Database reads                                       |
| ----------------------- | ---------------------------------------------------- |
| Page served from ISR    | None                                                 |
| Render, Data Cache hit  | The tenant row (already read today)                  |
| Render, Data Cache miss | Plus the document set, once per instance per version |
| Draft preview render    | The document set with draft copies, every request    |

A document set is about 0.7 MB per 100 posts. Evaluating a static query over a 1,000-post site takes single-digit to low-hundreds of milliseconds.

## Presenting rows as documents

The store keeps what Sanity computes or holds elsewhere in columns and tables. `@shinefold/service` turns rows back into the shape the queries read:

| Queries read                            | Comes from                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------- |
| The document's fields                   | `published` (or, for a draft read, `draft` where present, else `published`) |
| `_id`, `_type`                          | Inside the JSON already                                                     |
| `_createdAt`, `_updatedAt`              | `created_at`, `updated_at`, as ISO strings                                  |
| `_rev`                                  | `revision`, as a string                                                     |
| `image.asset->` (a `sanity.imageAsset`) | One synthetic document per `content_assets` row (below)                     |

Each asset row becomes:

```
{
  _id: id, _type: 'sanity.imageAsset',
  url, mimeType: media_type, size: size_bytes, originalFilename: original_filename,
  _createdAt: created_at,
  metadata: { lqip: blur_placeholder, dimensions: { width, height, aspectRatio: width / height } }
}
```

so `sanityImageAssetFragment` and `heroImage.asset->url` resolve unchanged. An image field in a document refers to its asset as `{ _ref: <content_assets.id> }`, as it does today.

Documents in the trash (`deleted_at` set) are left out. A document with no published copy is left out of a published read.

No query reads `_createdAt` or `_updatedAt` today; they are filled so a future query reads the same values from either source.

## Draft reads

Today a draft preview sets `perspective: DRAFTS` on the context, Sanity overlays `drafts.*` copies, and `runQuery` forces `no-store`. For a store context with `perspective: DRAFTS`:

- Each document resolves to its draft copy where one exists, else its published copy. Both copies hold the plain `_id`, so no id rewriting is needed; `toPublishedId` in loaders stays harmless.
- The query result is never cached, and the document set is loaded for that request only.
- `getDraftPagePath`, which forces the draft perspective for a single read, works the same way.

## Images

### What changes in the view-model

`ISanityImage` (`@shinefold/config`) gains the asset's file `url`, projected from `asset->url`. Sanity image assets carry `url` too, so the field is filled for both sources and the type stays one shape. The name `ISanityImage` stays until the cutover epic.

### Rendering

| Source | Page image                                                                                                                     | Sharing image                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| Sanity | `sanity-image` against the CDN base URL, as today                                                                              | `urlForSanityImage`, as today (uncropped) |
| Store  | `next/image` over the asset `url`, `object-fit: cover`, `object-position` at the focal point, `placeholder="blur"` from `lqip` | The share-image route below               |

- **The component decides by its provider.** `SanityImageBaseUrlProvider` already sits in `site-providers.tsx`; it is given a base URL only for a Sanity context. With a base URL, the shared image component renders `sanity-image`; without one, the store branch.
- **Focal point.** Stored as today: `hotspot` with `x` and `y`. `toSanityImage` drops a hotspot missing `width` or `height`, so the store writes `width: 1, height: 1` beside `x` and `y` (the media epic's focal-point control must do the same). Absent a hotspot, the centre is used, as today.
- **Crop.** The store's editor has no crop. A store image ignores `crop`; content copied from Sanity with a crop renders uncropped at its focal point. The cutover epic decides whether a migration bakes crops into files.
- **Resizing** is Vercel Image Optimization through `next/image`. `next.config.ts` allows `*.blob.vercel-storage.com` next to `cdn.sanity.io`; the CSP's `img-src` already allows the Blob host.
- **SVG** assets (the starter placeholders) render unoptimized, since the optimizer refuses SVG.
- **The author avatar** in `post-article.tsx` is a plain URL handed to `@shinefold/ui`'s `Avatar`; for a store image it comes from `next/image`'s `getImageProps` at the avatar size.
- `@shinefold/ui` takes images as slots or plain URLs and needs no change.

### Sharing (Open Graph) images

A store tenant's sharing image is served by a route on the tenant's own host, `/api/share-image/<assetId>?x=<fx>&y=<fy>`:

- It resolves the tenant by host and the asset from the tenant's warm document set, so it serves only that tenant's own assets and is never an open proxy.
- It cuts the largest 1200 × 630 frame that fits the image, centred on the focal point and clamped to the edges, resizes it with `sharp`, and answers with a long, immutable cache lifetime. An asset's file never changes under its id, and the focal point is part of the URL, so a moved focal point is a new URL.
- `toMetadata` and the blog-posting structured data point at it for a store tenant.

### Starter placeholder images

The two placeholder SVGs stay single-sourced in `@shinefold/config` (`starter-placeholder-image-files.ts`). The site serves them at fixed paths, `/starter-images/placeholder-logo.svg` and `/starter-images/placeholder-illustration.svg`, from a route that returns the config's SVG with a long cache lifetime. The starter-content and QA seeds (epic #8339) write asset rows whose `url` is that path. The path is relative, so it resolves on whichever host serves the tenant; `metadataBase` makes it absolute in metadata.

## Publish notifies the site

After this epic a publish in `apps/platform` (built by a later epic) calls an endpoint on `apps/web`. It is modelled on `/api/revalidate-site-config`.

### Contract

`POST /api/revalidate-content`

- `Authorization: Bearer <SITE_CONFIG_REVALIDATE_SECRET>` — the existing platform-to-site secret, compared with `isSecretMatch`. Same caller, same trust boundary, and no new console variable.
- Body:

| Field       | Type                             | Notes                                                        |
| ----------- | -------------------------------- | ------------------------------------------------------------ |
| `tenantId`  | uuid                             |                                                              |
| `operation` | `create` \| `update` \| `delete` | `SANITY_WEBHOOK_OPERATION`'s values, with Sanity's meaning   |
| `before`    | document \| null                 | The published copy before the write; null on a first publish |
| `after`     | document \| null                 | The published copy after the write; null on unpublish/delete |

`create` is a first publish (no published copy before), `update` a republish, `delete` an unpublish or a delete of a published document. Keeping Sanity's vocabulary lets every side-effect function run unchanged; the cutover epic renames the constant.

- `_type` and `_id` come from `after ?? before`. `slug`, `previousSlug` and the redirect fields are derived from `before` and `after` in TypeScript, giving the same values `REVALIDATE_WEBHOOK_PROJECTION` gives the Sanity webhook.
- The platform calls it after the write has raised `content_version`, so every read the endpoint makes sees the new content.

### Responses

| Case                       | Status | Effect                                                    |
| -------------------------- | ------ | --------------------------------------------------------- |
| Secret not configured      | 500    | Logged, nothing purged                                    |
| Missing or wrong bearer    | 401    | Nothing purged                                            |
| Malformed body             | 400    | Nothing purged                                            |
| Tenant unknown or archived | 200    | Ignored, as the webhook does                              |
| Tenant on `SANITY`         | 409    | Nothing purged; its webhook owns it                       |
| Accepted                   | 200    | `{ revalidated, pathPurged, type, id, bookmarksRemoved }` |

### What it runs

The same pipeline as `/api/revalidate`, with the store context in place of Sanity credentials:

1. Tenant check and activity stamp (`resolveWebhookTenant`).
2. Base tags from `getRevalidateTagsForType`, plus `module:<id>` tags from `getReferencingModuleIds` (which runs over the store through the context), each in plain and `t:<tenantId>:` form (`buildRevalidatedTags`, generalised from project id to cache scope).
3. Path purge (`purgeRevalidatedCache`).
4. Side effects, unchanged functions:

| Side effect                     | Runs on                       | Store-specific need                           |
| ------------------------------- | ----------------------------- | --------------------------------------------- |
| Remove deleted post's bookmarks | `delete` of a post            | None                                          |
| Stamp first post published      | non-`delete` of a post        | None                                          |
| Start newsletter post send      | `create` of a post            | The worker reads the post from the store      |
| Schedule post purge             | non-`delete` of a future post | The worker's callback resolves a store tenant |
| Start summary generation        | `create` of a post            | Not for a store tenant in this epic (below)   |
| Touch tenant activity           | every accepted call           | None                                          |

### The worker

`apps/worker` reads two things from a tenant's published content today, both through a published Sanity client: the post for a newsletter send (`read-newsletter-post.ts`) and a post's `publishedAt` before a scheduled purge or summary run (`read-post-published-at.ts`). For a store tenant it reads the published copy with the store's get, and the cover image URL from the asset row the hero image refers to. `apps/worker` already imports `@shinefold/db`; it does not need GROQ for these two reads.

The worker's callback to `/api/revalidate/scheduled-post` resolves the tenant through `readSignedTenantRequest`, which returns the content context for either source.

### Summary generation

Summary generation writes its result into the post's draft copy for an editor to approve. The store has no draft write until the editor epics add one, so a store tenant's first publish starts no summary in this epic. The posts epic, which builds post drafts, wires it.

## Entry points that resolve a context

One function in `apps/web` turns a tenant row into a content context for either source; every place that today calls `toTenantSanityCredentials` or `getTenantSanityCredentials` calls it instead:

| Entry point                                    | File                                                            |
| ---------------------------------------------- | --------------------------------------------------------------- |
| Pages, layouts, modules, metadata              | `server/request-context/to-sanity-context/to-sanity-context.ts` |
| Sitemap, feeds, legal-page API (host-resolved) | `server/tenant/tenant-sanity-context/tenant-sanity-context.ts`  |
| Translation map                                | `server/translation-map/get-tenant-translation-map/`            |
| Internal pages                                 | `server/internal-pages/read-internal-page-request/`             |
| Site-config path purge                         | `server/revalidate/resolve-tenant-site-paths/`                  |
| Worker callbacks                               | `server/signed-request/read-signed-tenant-request/`             |

A store tenant never falls back to the platform's own Sanity project. The platform fallback (no tenant) stays a Sanity context.

## Testing against a store tenant

The Playwright flow specs in `apps/web/e2e` run unchanged against a QA tenant on `POSTGRES`, seeded by the QA fixture seed (#8339). `playwright.config.ts` gains a project that runs the `growth-en` specs against `SMOKE_POSTGRES_URL`; `.github/workflows/playwright-smoke.yml` passes the repository variable through and skips the project while it is empty, as it does for `SMOKE_URL`.

## Out of this epic

- Uploads, the media grid and the focal-point control (media epic).
- Draft saving and publishing in the editor, and so the platform side of the publish call (editor and posts epics).
- Summary generation for a store tenant (posts epic).
- Sample-content removal and provisioning reads in `apps/worker` (provisioning epic).
- Renaming `sanityContext`, `ISanityImage`, `SANITY_WEBHOOK_OPERATION`, and removing the Sanity branch, `sanity-image`, `@sanity/image-url` and the Sanity webhook route (cutover epic).
