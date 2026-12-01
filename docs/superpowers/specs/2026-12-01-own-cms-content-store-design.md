# Own CMS: content store design

The design behind epic #8339, "a tenant's content is stored in Postgres". The
plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`.

## What is stored

A document is the JSON object the site and the starter content already use:
`_id`, `_type`, its fields, and references as `{ _ref }`. Nothing in its shape
changes, which is what lets the existing queries run over it.

Each document has two copies, a draft and a published one. Either may be
absent: a new document has only a draft, a seeded one only a published copy.
Both copies hold the plain `_id`; the `drafts.` prefix is not stored.

## Tables

### `content_documents`

| Column         | Notes                                                         |
| -------------- | ------------------------------------------------------------- |
| `tenant_id`    | Foreign key to `tenants`, cascading                           |
| `id`           | The document `_id`. Primary key with `tenant_id`              |
| `type`         | The document `_type`                                          |
| `language`     | The document-level language, for the 13 page types; else null |
| `draft`        | `jsonb`, nullable                                             |
| `published`    | `jsonb`, nullable                                             |
| `revision`     | Integer, raised on every write                                |
| `created_at`   |                                                               |
| `updated_at`   |                                                               |
| `published_at` | Nullable                                                      |
| `deleted_at`   | Nullable; a set value means the document is in the trash      |
| `deleted_by`   | Nullable foreign key to `users`, set null on delete           |

- An index on `(tenant_id, type)`.
- A check that `draft` and `published` are not both null.
- `type` and `language` repeat values that sit inside the JSON, so lists and
  rules can filter without reading it. The write functions set them; nothing
  else does.
- `_createdAt`, `_updatedAt` and `_rev` are not stored in the JSON. The read
  path fills them from the columns.

### `content_references`

One row per reference from one document to another, per copy.

| Column      | Notes                                                   |
| ----------- | ------------------------------------------------------- |
| `tenant_id` | With `from_id`, a cascading foreign key to the document |
| `from_id`   | The document that holds the reference                   |
| `to_id`     | The document referred to; no foreign key                |
| `copy`      | `DRAFT` or `PUBLISHED`                                  |

- Primary key on all four. An index on `(tenant_id, to_id)`.
- `to_id` has no foreign key because a reference may point at a document that
  does not exist yet, as it can today.
- The ids come from `collectReferenceIds` in `@shinefold/utils`, which already
  walks a document for `_ref` values.

### `content_assets`

| Column              | Notes                                    |
| ------------------- | ---------------------------------------- |
| `tenant_id`         | Foreign key to `tenants`, cascading      |
| `id`                | Primary key with `tenant_id`             |
| `url`               | Where the file is served from            |
| `media_type`        |                                          |
| `size_bytes`        |                                          |
| `width`, `height`   | Nullable for a file that is not an image |
| `blur_placeholder`  | Nullable                                 |
| `original_filename` |                                          |
| `created_at`        |                                          |
| `created_by`        | Nullable foreign key to `users`          |

Alt text stays on the image field inside a document, as it is today. The read
path presents each row to the queries as an image-asset document; that
projection belongs to epic #8340.

### Two columns on `tenants`

In their own `tenant-content-columns.ts`, spread into the table the way the
plan, status and billing columns are.

- `content_source`: `SANITY` or `POSTGRES`, not null, default `SANITY`. Dev
  only; the cutover epic deletes it.
- `content_version`: integer, not null, default 0. Raised on every change to
  published content.

`CONTENT_SOURCE` and `CONTENT_COPY` live in `packages/db/src/constants/`,
since the database persists them and only the apps on top of it read them.

## Constraints

- **No interactive transactions.** `@shinefold/db` uses Neon's HTTP driver, and
  no query in the package opens a transaction today. A document write and its
  reference rows therefore go to the database as one statement. The `db` agent
  confirms the mechanism against the driver and the test database before
  building on it.
- **Functions arrive with their first caller.** This epic adds what the seeds
  and the read path need: create-if-missing, replace, get, list and count.
  Saving a draft, publishing and the trash are added by the editor epics that
  call them. The columns they need are in the table from the start, with one
  addition: the editor foundation adds a nullable `updated_by`, so "changed
  elsewhere" can name who saved last.
- **Isolation is by query.** Every function takes a `tenantId`, as the rest of
  the package does.

## Seeds

- **Starter content.** `seedTenantContent` in `apps/worker` builds the same
  documents with `buildStarterDocuments` and, for a tenant on `POSTGRES`,
  writes them with create-if-missing as published copies. It stays idempotent
  on the tenant's own `settings_site` document. No token is minted and nothing
  is retried for permission propagation.
- **QA fixtures.** The fixture seed moves from `packages/studio` to a
  `packages/db` script beside `seed-qa-users`, because `packages/studio` cannot
  import the database. For a tenant on `POSTGRES` it replaces each fixture
  document by its fixed id and clears its draft, as it does today.
- **Placeholder images.** The two starter placeholder images are written as
  asset rows that point at static files the site serves, not uploaded per
  tenant. Their `url` is `/starter-images/placeholder-logo.svg` and
  `/starter-images/placeholder-illustration.svg`; the route that serves them
  is added by epic #8340.
- **The growth layer is not part of seeding a Postgres tenant.** Today
  seeding hands it a Sanity client; for a Postgres tenant it is written by
  epic #8342.
- **A focal point is stored with `width: 1` and `height: 1`** beside `x` and
  `y`, because the read layer drops one without them.

## Not in this epic

Uploads, the editor's write functions, the read path, and removing the Sanity
columns from `tenants`.
