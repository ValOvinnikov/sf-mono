# Getting started

> Part of the docs split described in [`docs/README.md`](../README.md). See
> the root [`README.md`](../../README.md) for what this project is; this file
> is how to run it locally.

## Requirements

**Node 20.19+** and **pnpm 11+**.

## Install & configure

```bash
pnpm install

# Copy env templates and fill in your Sanity project values
cp apps/web/.env.example apps/web/.env.local
cp packages/studio/.env.example packages/studio/.env.local
```

Local-dev environment variables (see each app's `.env.example` for the full,
authoritative list — this is the subset you need to get `pnpm dev` running;
the complete reference, including deploy/CI-only vars, is
[`docs/context/environment-variables.md`](./environment-variables.md)):

| Variable                        | Purpose                                                                                 |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project id                                                                       |
| `NEXT_PUBLIC_SANITY_DATASET`    | usually `production`                                                                    |
| `NEXT_PUBLIC_SITE_URL`          | fallback canonical origin for SEO / sitemap / RSS (a tenant's own `primaryDomain` wins) |
| `SANITY_API_READ_TOKEN`         | drafts / preview only                                                                   |
| `SANITY_REVALIDATE_SECRET`      | on-demand ISR webhook secret                                                            |

Add `http://localhost:3000` (and your deployed origin) to the project's CORS
origins at [manage.sanity.io](https://manage.sanity.io).

## Scripts (run from the repo root)

| Command           | What it does                                        |
| ----------------- | --------------------------------------------------- |
| `pnpm dev`        | Run all workspaces in dev (Next.js + Sanity Studio) |
| `pnpm build`      | Build everything (`typegen` runs first)             |
| `pnpm test`       | Run Vitest across packages                          |
| `pnpm test:watch` | Vitest in watch mode                                |
| `pnpm type-check` | `tsc --noEmit` across the graph                     |
| `pnpm lint`       | ESLint across packages                              |
| `pnpm typegen`    | Regenerate Sanity types into `@shinefold/config`    |
| `pnpm format`     | Prettier write                                      |

Scope to one workspace with `pnpm --filter <name>`, e.g.
`pnpm --filter web dev` or `pnpm --filter @shinefold/ui test`.

## QA fixture tenants

Manual and Playwright tests run against five dev tenants whose content comes
from one committed seed. The owner creates the tenants; the seed only fills
their content.

| Fixture     | Tenant                          | Content                                                                                                                             |
| ----------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `GROWTH_EN` | Growth, English default + Dutch | Blog starter, two posts, a page per module, navigation, footer; a Dutch Home and welcome post, and the home call to action in Dutch |
| `GROWTH_NL` | Growth, Dutch default + English | The same content, written for a Dutch default                                                                                       |
| `FREE`      | Free                            | Blog starter, the two posts and a page with a Growth module                                                                         |
| `DOCS`      | Docs site                       | Docs starter with a second navigation level under one guide                                                                         |
| `SCRATCH`   | Scratch, for destructive steps  | Blog starter, the two posts and a newsletter signup on home                                                                         |

Seed one fixture into a tenant's dataset with a write token for that tenant's
Sanity project:

```bash
SANITY_AUTH_TOKEN=<tenant write token> pnpm --filter @shinefold/studio qa:seed --fixture=GROWTH_EN --project-id=<tenant project id> --dataset=development
```

For a tenant whose content source is `POSTGRES`, seed the fixture into the
development database instead, naming the tenant by a domain it serves:

```bash
DEVELOPMENT_DB_HOST=<dev Neon host> pnpm --filter @shinefold/db db:seed-qa-tenant -- --fixture=GROWTH_EN --tenant=<domain>
```

It records the two starter placeholder images as asset rows pointing at the
site's `/starter-images/` files, writes each fixture document as a published
copy and raises the tenant's content version. It refuses a tenant on `SANITY`,
and writes nothing unless `DATABASE_URL`'s host is the development database's.

Every document has a fixed id, so a re-run of either seed replaces the fixture's documents,
drops their unpublished drafts and restores them instead of adding copies. The Studio script refuses any dataset but
`development`, the name dev tenants' datasets carry. Fixture content uses the
`starter.*`, `provisioning.*` and singleton ids provisioning seeds, plus its own
`qa.*` ids; a test that needs more content adds it under `qa.<issue>.*` and
removes it when the issue closes.

Addresses on the default language:

| Page                   | Address                                       |
| ---------------------- | --------------------------------------------- |
| Home                   | `/`                                           |
| Blog index (Post List) | `/blog`                                       |
| Posts                  | `/blog/qa-first-post`, `/blog/qa-second-post` |
| Related Reading        | `/blog/qa-second-post`                        |
| Module index           | `/modules`                                    |
| Growth module on Free  | `/growth-stats` (Stats, `FREE` only)          |
| Docs, second level     | `/guides/getting-started/qa-first-deep-guide` |

Each other module has a page at `/modules/<page>`: `hero-blog`,
`hero-statement`, `hero-profile`, `content`, `call-to-action`,
`latest-posts`, `featured-posts`, `taxonomy-list`, `feature-list`,
`feature-highlights`, `logo-wall`, `testimonial`, `team`, `stats`,
`timeline`, `faq`, `embed`, `pricing`, `contact-form`, `cookie-settings` and
`newsletter`. Section Pages is the list on `/modules` itself. The Statement Hero
links to the Business Services page it comes with, at `/services` (`/diensten`
in the Dutch-default fixture).

## Signing in as a QA user

`db:seed-qa-users` gives tests a signed-in session per QA user on the
development database, with no inbox. It creates (or reuses) these QA users,
grants their roles, replaces each one's session, and prints every token once:

- a super admin, an admin and a moderator;
- a site reader for each `--tenant`, and an editor on the first one;
- with `--postgres-tenant=<domain>`, an editor on the Postgres QA site, which
  gets no reader;
- a QA owner for each `--tenant` and the Postgres QA site,
  `qa.owner.<domain with dots as dashes>@shinefold.test`;
- `qa.siteless@shinefold.test`, a platform user with no role and no site, who
  lands on onboarding.

Each run first deprovisions and deletes every site the siteless user owns from
an earlier run, with `db:deprovision-tenant`'s steps, so it starts with no site
again. A run that finds such a site also needs that tool's variables
(`SANITY_MANAGEMENT_TOKEN`, `VERCEL_TOKEN`, `VERCEL_PROJECT_ID_WEB`,
`TENANT_ROOT_DOMAIN`, `WEB_APP_URL` and `SITE_CONFIG_REVALIDATE_SECRET`), and
stops before seeding anyone else if a teardown fails.

`--siteless-only` resets the siteless user alone — removes any site it owns and
issues a fresh platform token — and leaves every other QA user's session as it
is. A flow spec calls the same reset as `resetSitelessQaUser()`
(`packages/db/scripts/seed-qa-users/reset-siteless-qa-user.ts`), which returns
the token without printing it.

```bash
DEVELOPMENT_DB_HOST=<dev Neon host> pnpm --filter @shinefold/db db:seed-qa-users -- --siteless-only
```

Each QA owner becomes its site's only owner: the run removes every other
account's owner membership on a QA site, and leaves that account's sessions
and its other sites alone.

```bash
set -a && source apps/web/.env.local && set +a
```

```bash
DEVELOPMENT_DB_HOST=<dev Neon host> pnpm --filter @shinefold/db db:seed-qa-users -- --tenant=<qa domain> --tenant=<qa domain>
```

It exits before writing anything unless `DATABASE_URL`'s host is
`DEVELOPMENT_DB_HOST`, or if a `--tenant` domain serves no tenant or names a
tenant with no owner account yet.

The Postgres QA site is the `GROWTH_EN` fixture on a Growth tenant, with
English its default language and Dutch live: move it with
`db:set-content-source`, fill it with `db:seed-qa-tenant`, then pass it as
`--postgres-tenant`. It gets a QA owner the way each `--tenant` does. The run refuses a site that is on Sanity, is not on
Growth, or does not have English default and Dutch live.

To check the content ceiling, fill a Postgres QA site with draft pages and
posts up to it, and remove them again afterwards. Either run does only that,
so the QA users' tokens stay valid:

```bash
DEVELOPMENT_DB_HOST=<dev Neon host> pnpm --filter @shinefold/db db:seed-qa-users -- --fill-ceiling=<qa domain>
DEVELOPMENT_DB_HOST=<dev Neon host> pnpm --filter @shinefold/db db:seed-qa-users -- --remove-ceiling-fill=<qa domain>
```

The remove run deletes only the drafts a fill run added. Set a printed token as that app's session
cookie on its host:

| App        | Cookie (deployed)                        | Cookie (`localhost`)            |
| ---------- | ---------------------------------------- | ------------------------------- |
| `PLATFORM` | `__Secure-authjs.platform.session-token` | `authjs.platform.session-token` |
| `SITE`     | `__Secure-authjs.session-token`          | `authjs.session-token`          |

A site token signs its reader in on that QA site only; the platform treats it
as no session. Running the script again revokes the QA users' previous
tokens. The magic-link, Google and GitHub sign-in flows themselves stay manual
checks.

## Platform flow specs

`apps/platform/e2e` holds Playwright specs for platform flows, signed in with
the sessions `db:seed-qa-users` prints. They run from a local session against
dev; no CI job runs them.

| Spec                               | Signed in as                                                        | Checks                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `operator-tenants.spec.ts`         | the QA super admin                                                  | the Free QA tenant shows in the tenants list                                                                                                                                                                                                                                                                                                             |
| `operator-pages.spec.ts`           | the QA super admin                                                  | each platform page, and the Scratch tenant's Overview, Activity, Provisioning, Billing and Danger pages, answers 200, shows its heading and logs no console error                                                                                                                                                                                        |
| `operator-blocked-signups.spec.ts` | the QA super admin                                                  | the domain `qa-blocked.shinefold.test` added on Blocked sign-ups shows in the list, and is gone once removed                                                                                                                                                                                                                                             |
| `operator-pin-tenant.spec.ts`      | the QA admin                                                        | the Scratch tenant pinned from its row in the tenants list shows in the Pinned card, and leaves it once unpinned                                                                                                                                                                                                                                         |
| `owner-dashboard.spec.ts`          | the Growth owner                                                    | the owner's dashboard opens on their own site                                                                                                                                                                                                                                                                                                            |
| `owner-pages.spec.ts`              | the Growth owner                                                    | each owner page from Dashboard to Help answers 200, shows its heading and logs no console error                                                                                                                                                                                                                                                          |
| `look-save.spec.ts`                | the Scratch owner                                                   | a saved brand name reaches the site header                                                                                                                                                                                                                                                                                                               |
| `features-save.spec.ts`            | the Scratch owner                                                   | the newsletter signup leaves the home page while Newsletter is off and returns when it is on                                                                                                                                                                                                                                                             |
| `voice-save.spec.ts`               | the Scratch owner                                                   | a saved Not found heading reaches the site's 404 page, and Reset brings the default back                                                                                                                                                                                                                                                                 |
| `free-locked-setting.spec.ts`      | the Free owner                                                      | the heading font is locked to Growth on Look                                                                                                                                                                                                                                                                                                             |
| `page-access.spec.ts`              | no one, a reader, the Postgres editor, the Free owner, the QA admin | the dashboard and tenants list send a signed-out visitor or a reader's site session to sign in; Team and Billing 404 for the editor and Team for the Free owner, none of them in their sidebar; Admins, Blocked sign-ups, Releases and the Scratch tenant's Danger page 404 for the admin, whose tenants list still opens                                |
| `content-editor.spec.ts`           | the Postgres owner and editor                                       | a topic saves, publishes, trashes, restores and deletes for good; the editor cannot delete for good                                                                                                                                                                                                                                                      |
| `content-languages.spec.ts`        | the Postgres owner                                                  | a page translated into Dutch shows its Dutch heading at `/nl/{address}` and its English one at `/{address}`; a Dutch module heading on the Home shows at `/nl`                                                                                                                                                                                           |
| `content-rich-text.spec.ts`        | the Postgres owner                                                  | bold, italic, a list and links in a bio and an FAQ answer survive publish and reload                                                                                                                                                                                                                                                                     |
| `media.spec.ts`                    | the Postgres owner                                                  | an uploaded image's focal point and alt text save, the picker fills a person's image, an image in use cannot be deleted, and a renamed text file is refused                                                                                                                                                                                              |
| `post-editor.spec.ts`              | the Postgres owner                                                  | a published post reaches the blog index; a post scheduled a day ahead shows Scheduled and stays off it                                                                                                                                                                                                                                                   |
| `pages-and-modules.spec.ts`        | the Postgres owner                                                  | a new call to action shows in the preview and, published, on the site with its bold word; a library module edited on a second page is copied, leaving the first                                                                                                                                                                                          |
| `content-rules-and-roles.spec.ts`  | the Postgres owner and editor                                       | the editor finds Navigation read-only, has no Delete on a page, and trashes and restores a post; a post at an address another post uses does not publish until the address changes; a page the menu links to cannot be deleted until its link is gone; a moved landing page leaves a read-only automatic redirect (marked `fixme` until #8525 is on dev) |
| `sign-up-and-edit-home.spec.ts`    | the siteless QA user                                                | a site created through onboarding reaches ready, and a published home-page heading reaches the site                                                                                                                                                                                                                                                      |

`sign-up-and-edit-home.spec.ts` needs dev's platform on
`NEW_TENANT_CONTENT_SOURCE=POSTGRES`, and needs no seed run of its own. Before
each run it resets the siteless QA user with `resetSitelessQaUser()` — removing
any site an earlier run left behind — and signs in with the token that returns,
which is never printed. After each run, failed or not, it deletes the site it
created through the operator Danger page, so the user is siteless again.

`look-save.spec.ts`, `features-save.spec.ts` and `voice-save.spec.ts` change
a setting on the Scratch tenant and restore what they found afterwards, failed
or not. Each waits up to a minute for the site to show the saved value and
fails if it does not. `features-save.spec.ts` needs Newsletter on and the
newsletter signup the `SCRATCH` fixture seeds on the home page.

`content-rules-and-roles.spec.ts` deletes for good every post, page and link it
creates and takes its menu item back off Navigation, failed or not. The
automatic redirect its moved page leaves stays, since nobody can delete one, so
each run adds one redirect to the Postgres QA site.

`operator-blocked-signups.spec.ts` removes `qa-blocked.shinefold.test` before
and after each run if it is blocked. `operator-pin-tenant.spec.ts` restores the
QA admin's pin on the Scratch tenant to what it found, failed or not. Neither
sends an email or starts a worker run, and neither suspends, archives,
deprovisions or creates a tenant.

`owner-pages.spec.ts`, `operator-pages.spec.ts` and `page-access.spec.ts`
only open pages: none submits a form or presses an action button, so a run
writes nothing. The Studio and Content pages are left out.
`page-access.spec.ts` needs the Free QA site to have no editor, so pass it
after the first `--tenant`.

The Playwright config loads `apps/platform/.env.e2e.local` when it exists
(gitignored; a variable already set in the shell wins). Put each value from the
seed's output in it:

```dotenv
PLATFORM_E2E_URL=<dev platform origin>
VERCEL_AUTOMATION_BYPASS_SECRET=<dev platform's protection bypass secret>
PLATFORM_E2E_OPERATOR_TOKEN=<PLATFORM token of qa.superadmin@shinefold.test>
PLATFORM_E2E_ADMIN_TOKEN=<PLATFORM token of qa.admin@shinefold.test>
PLATFORM_E2E_READER_TOKEN=<SITE token of any QA reader>
PLATFORM_E2E_GROWTH_DOMAIN=<GROWTH_EN domain>
PLATFORM_E2E_GROWTH_OWNER_TOKEN=<its QA owner's token>
PLATFORM_E2E_FREE_DOMAIN=<FREE domain>
PLATFORM_E2E_FREE_OWNER_TOKEN=<its QA owner's token>
PLATFORM_E2E_SCRATCH_DOMAIN=<SCRATCH domain>
PLATFORM_E2E_SCRATCH_OWNER_TOKEN=<its QA owner's token>
PLATFORM_E2E_POSTGRES_DOMAIN=<Postgres QA domain>
PLATFORM_E2E_POSTGRES_OWNER_TOKEN=<its QA owner's token>
PLATFORM_E2E_POSTGRES_EDITOR_TOKEN=<its editor's token>
DATABASE_URL=<dev database URL>
DEVELOPMENT_DB_HOST=<dev Neon host>
```

The operator token is the super admin's, because deleting a site on the Danger
page needs that role. When the reset finds a site left behind by a run whose
teardown did not finish, it also needs `db:deprovision-tenant`'s variables
("Signing in as a QA user" above); add them to the file too. Then the whole
procedure for the sign-up spec, twice in a row, is:

```bash
pnpm --filter platform test:e2e sign-up-and-edit-home --repeat-each=2
```

and every spec runs with:

```bash
pnpm --filter platform test:e2e
```

A spec whose variable is unset fails naming it. The session cookie is the
`__Secure-` form when `PLATFORM_E2E_URL` is `https`, and the plain form
otherwise.

## Dev ports

Each dev server binds an explicit, fixed port so `pnpm dev` can run every app
at once without one silently falling back to a different port:

| App / tool                       | Port   |
| -------------------------------- | ------ |
| `apps/web` (`next dev`)          | `3000` |
| `apps/platform` (`next dev`)     | `3001` |
| `packages/studio` (`sanity dev`) | `3333` |
| `packages/ui` Storybook          | `6006` |
| `apps/web` Storybook             | `6007` |

## Shared dependency versions (pnpm catalogs)

Dependencies pinned to the same version across every workspace live once in
`pnpm-workspace.yaml`'s `catalog:` block instead of being hardcoded in each
`package.json`:

```yaml
# pnpm-workspace.yaml
catalog:
  typescript: ^6.0.3
```

A consuming `package.json` references the catalog entry instead of a version
range:

```json
"typescript": "catalog:"
```

Run `pnpm install` after adding or changing a catalog entry — pnpm resolves
the `catalog:` protocol against `pnpm-workspace.yaml` and records the
resolved version in `pnpm-lock.yaml` per package, same as any other
specifier. **Only promote a dependency to the catalog once at least two
workspaces pin it to the identical version** — a single consumer, or
consumers that intentionally diverge, should keep a normal version range.
To add a new catalog entry: add the key under `catalog:`, replace every
matching hardcoded version with `"catalog:"` in each consuming
`package.json`, then run `pnpm install` and confirm the lockfile diff only
changes `specifier` fields (not resolved `version` fields) — a version bump
belongs in its own change, not bundled with a catalog migration.
The `catalog:` protocol resolves identically in a `dependencies`,
`devDependencies`, or `peerDependencies` block — `react`/`react-dom` (in
`dependencies` for `packages/studio`/`apps/web`, `peerDependencies` for
`packages/ui`) confirmed this alongside the earlier `devDependencies`-only
migrations.

## Deploying

Deploys are automated by CI, not run by hand — see
[`docs/DEPLOY.md`](../DEPLOY.md) for the one-time environment setup (datasets,
tokens, Vercel projects, secrets, webhooks, CORS) and the release runbook, and
[`docs/context/ci-automation.md`](./ci-automation.md) for what each workflow
does.
