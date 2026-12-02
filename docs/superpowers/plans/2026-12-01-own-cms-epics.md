# Own CMS: epics and slices, for review

A proposal. Nothing here is filed. Every epic and issue goes into the
`R1 — public launch` milestone with `prio:next`. Sub-issue bodies are written
per epic once that epic is approved; this page gives each one's title and what
"done" means.

The editor's screens and states are in
`docs/superpowers/specs/2026-12-01-own-content-editor-design.md`.

## Umbrella

**epic: content is stored and edited in our own product, without Sanity**

### Why

Each tenant gets its own free Sanity project. That makes project creation
rate-limited, sign-in two steps, roles a paid feature, the embedded Studio
fragile, and every free-tier limit a risk to a paying tenant.

### Shape

- Content lives in Postgres as the same documents it is today, with a draft
  and a published copy.
- The site keeps its existing queries; they run over a tenant's documents
  loaded from Postgres.
- The editor is part of `apps/platform`, signed in once, with roles from
  `memberships`.
- Publishing invalidates the site's cache directly.
- At the end no workspace depends on a Sanity package and no tenant row holds
  a Sanity value.

### Order

```
1 Store ──┬─ 2 Read path ─────────────────────────────┐
          ├─ 3 Content model ─ 4 Editor foundation ─┬─ 5 Rich text ──┐
          │                                         ├─ 6 Media ──────┤
          │                                         ├─ 7 Pages ──────┼─ 10 Rules ─┐
          │                                         ├─ 8 Posts ──────┤            ├─ 12 Cutover
          │                                         └─ 9 Languages ──┘            │
          └─ 11 Provisioning ─────────────────────────────────────────────────────┘
```

- Epics 1, 2, 3 and 11 need no design and can start at once.
- Epic 4 onward needs the canvas for its own screens.
- Epics 5 to 9 run in parallel once epic 4 has landed the shared field
  components.
- A per-tenant content-source switch, for dev only, lets every PR merge while
  the Studio still works. Epic 12 deletes it.

### Done when

`SPEC.md` (layer contracts, the content model and data flow), `CLAUDE.md`
(layer contracts), the agent guides, and the feature pages for embedded
studio, studio authoring, tenant provisioning, tenant access, multi-tenancy
and site templates describe the product without Sanity.

## Decisions this write-up adds

Accepted by the owner on 2026-12-01.

1. **The preview is the real site in a frame**, reading the draft through the
   existing draft-preview route. `apps/platform` may not import the read
   layer, so rendering the preview from platform components would mean a
   second copy of every page. A frame has none and cannot drift.
2. **The content model moves to `@shinefold/config`** as our own field
   descriptions, and the content types are generated from them. The current
   generated types file is the acceptance baseline: the new output must be
   type-compatible with it. `packages/studio` is deleted in epic 12.
3. **A schema freeze** from the day epic 3 starts. Three module epics are in
   flight against the Sanity schema (#8233, #8246, #8251). They either merge
   first or wait and land in the new model.

## Epics

Titles are the proposed issue titles. Counts are PRs.

### 1. Content store (6)

**epic: a tenant's content is stored in Postgres**

- `feat(db)`: documents table with draft and published copies, revision and
  soft delete, scoped by tenant.
- `feat(db)`: references table kept in step on every write, answering "what
  uses this document".
- `feat(db)`: asset records (dimensions, blur placeholder, size, the image's own alt text and focal point, and the trash).
- `feat(db)`: a tenant records its content source (the dev-only switch) and a
  content version that changes on every publish.
- `feat(worker)`: the starter content is written to Postgres for a tenant on
  the new source.
- `feat(db)`: the QA fixture seed fills a Postgres tenant.

Design: `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`.

Done: a QA tenant on the new source holds the same documents as its Sanity
twin. Not `cloud-ok`: each table needs a generated migration.

### 2. Read path (14)

**epic: the public site reads content from Postgres**

- `feat(service)`: queries run over a supplied set of documents; the Sanity
  client becomes one of two sources.
- `feat(web)`: load a tenant's documents once per request and keep them warm
  by content version.
- `feat(service)`: draft reads overlay the draft copies and are never cached.
- `feat(web)`: publish notifies the site, which invalidates by the existing
  tag map.
- `feat(web)`: what the Sanity webhook triggered runs from publish: bookmark
  clean-up, first-post stamp, newsletter send, scheduled-post purge, activity
  stamp. Summary generation writes a draft, so the posts epic wires it.
- `feat(worker)`: newsletter sends and scheduled-post runs read the post from
  the store.
- `feat(web)`: images render from our storage with the focal point. The
  design system never touches a Sanity image, so it has no ticket.
- `feat(web)`: sharing images are cut around the focal point.
- `test(web)`: the public-site flow specs pass against a tenant on the new
  source.

Done: every existing public flow spec passes unchanged on a Postgres tenant,
and a publish updates the page on the next request.

Design: `docs/superpowers/specs/2026-12-01-own-cms-read-path-design.md`.

### 3. Content model (12)

**epic: the content model is ours**

- `feat(config)`: a field-description format covering the fifteen field
  kinds, groups, visibility conditions and defaults.
- `feat(config)`: the 58 document types and 35 object types described in it,
  one PR per family (pages, modules, settings and the rest).
- `feat(config)`: content types generated from the descriptions, matching
  today's generated types exactly.
- `feat(config)`: the rules that need no lookup, as plain functions: 20 from
  the validator folders and about 40 written inline in schema files.
- `feat(db)`: the 17 rules that look at other documents, as queries.

The model holds no copy. Labels, help text, option names and rule messages go
in the platform's five catalogues; a rule returns a code and its values.

Done: the starter content of every site type validates against the new
model, as it does against the Studio schema today.

Design: `docs/superpowers/specs/2026-12-01-own-cms-content-model-design.md`.

### 4. Editor foundation (24)

**epic: an owner edits a document in the platform**

- `feat(platform-app)`: the Content sidebar items and routes.
- `feat(platform-app)`: the list table with status, languages and filters.
- `feat(platform-app)`: the form engine that renders a document from its
  description.
- `feat(platform-app)`: the new field components, one PR each: date and time,
  reference picker, sortable list and repeater, option tiles, a switch that
  reveals fields, the address field with URL preview.
- `feat(platform-app)`: automatic draft saving with its status.
- `feat(platform-app)`: publish, with the list of problems that block it.
- `feat(platform-app)`: "changed elsewhere" on a stale revision.
- `feat(platform-app)`, `feat(db)`: trash, restore and delete forever.
- `test(platform-app)`: flow spec — create, edit, publish and delete a simple
  document.

Done: Topics, Tags, Links and Site details are fully editable. People and
Reusable blocks are editable except their image and rich-text fields, which
show locked until the media and rich text epics land.

Design: `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`.

### 5. Rich text (11)

**epic: an editor writes an article in the platform**

- `feat(platform-app)`: the article field on the existing editor: headings,
  quote, the seven marks, lists.
- `feat(platform-app)`: the link dialog and the cookie-settings link.
- `feat(platform-app)`: one PR per insert — image, code block, aside,
  expandable section, table, cookie list.
- `feat(platform-app)`: the lighter variants first (bio, FAQ answer, testimonial, feature heading, post summary), on the existing editor; then the article.

### 6. Media (18)

**epic: an editor uploads and reuses images**

- `feat(platform-app)`: upload to storage with type and size checks.
- `feat(platform-app)`: the media grid and the media picker.
- `feat(platform-app)`: the focal-point control.
- `feat(platform-app)`: alt text per language and "Used on".
- `feat(platform-app)`, `feat(db)`: storage used against the plan's allowance.

Cost: storage and image delivery move from Sanity's CDN to ours; the per-plan
allowance is set in this epic (working values Free 500 MB, Starter 5 GB,
Growth 20 GB, 10 MB per upload; the owner confirms them before the pricing
page shows them).

### 7. Pages, modules and templates (31)

**epic: an owner builds a page from modules**

- `feat(config)`: every kind of page has a template, blog posts included, and a page holds its own sections after its template's.
- `feat(platform-app)`: the page tree with reorderable sub-pages.
- `feat(platform-app)`: the Guide builder — a set of pages with a sidebar is
  built as that sidebar, its pages published together (#8586–#8589).
- `feat(platform-app)`: the page editor with its sortable sections.
- `feat(platform-app)`: the module picker, with plan and feature locks.
- `feat(platform-app)`: the Modules library with "Used on".
- `feat(platform-app)`: the four repeater modules (pricing, timeline, stats,
  logo wall).
- `feat(platform-app)`: the Templates section and the template's fixed
  modules on a page.
- `feat(platform-app)`: publish names the other pages a shared module
  changes, and offers a copy for this page.
- `feat(platform-app)`, `feat(web)`: the preview frame.
- `feat(platform-app)`: Navigation, Footer and Redirects.
- `test(platform-app)`: flow spec — add a module to a page, publish, see it
  on the site.

### 8. Posts (17)

**epic: an editor writes, schedules and sends a post**

- `feat(platform-app)`: the post editor and its side panel, with the post template's sections and the post's own after the body.
- `feat(platform-app)`: the Sample badge on starter content.
- `feat(platform-app)`: publish date and the Scheduled status.
- `feat(platform-app)`: the summary with its review state and allowance.
- `feat(platform-app)`: send to subscribers and send a test.
- `feat(db)`: a site member is linked to the person who is them on that site (#8623).
- `feat(platform-app)`: a new post is credited to the member who starts it, asked once who they are; People marks that person as "You" (#8624, #8625).
- `test(platform-app)`: flow spec — write a post, publish, see it on the blog
  index.

### 9. Languages (9)

**epic: one language switcher for all content**

- `feat(platform-app)`: the switcher, and creating a page's translation.
- `feat(platform-app)`: per-language fields with "not translated yet".
- A one-language site shows no language controls: each ticket hides its own.
- `test(platform-app)`: flow spec — translate a page and a module.

### 10. Rules, roles and limits (17)

**epic: the editor enforces what the Studio enforced**

- `feat(platform-app)`: the lookup rules wired into publish.
- `feat(platform-app)`, `feat(db)`: moving a published landing page writes
  its redirects in the same transaction.
- `feat(platform-app)`: delete is refused for a document in use.
- `feat(platform-app)`: the Editor role's limits on every action.
- `feat(config)`, `feat(platform-app)`: audit events for publish, delete and
  restore.
- `feat(worker)`: the content ceiling warning replaces the Sanity document
  count.
- `feat(worker)`, `feat(platform-app)`: sample content's removal on a Postgres site (the Sample badge is epic 8's).

### 11. Provisioning without Sanity (12)

**epic: a new site is ready the moment sign-up finishes**

Both sources stay live until the cutover, so this epic makes a Postgres site
work and leaves a Sanity site as it is. It removes nothing.

- `feat(db)`: a site's provisioning steps and Studio access checks follow its
  content source.
- `feat(db)`, `feat(platform-app)`: a site can start on Postgres, on an
  environment set to do so or by hand on the development database.
- `feat(worker)`: a Postgres site is provisioned as domain, starter content,
  verify, with no Sanity project, token, webhook or invite.
- `feat(worker)`: the growth layer and cookie statements are written to a
  Postgres site.
- `feat(platform-app)`: setup progress, the dashboard and Team show a
  Postgres site no Studio and no invite.
- `test(platform-app)`: flow spec — sign up and edit the home page with one
  sign-in. Waits for the editor foundation.

Design: `docs/superpowers/specs/2026-12-01-own-cms-provisioning-design.md`.

### 12. Cutover and removal (32)

**epic: Sanity is removed**

- `refactor(worker)`: project creation, tokens, the webhook, and the owner
  and member access runs with their sweeps are removed.
- `refactor(db)`: the Sanity management client and the three Sanity-only CLI
  tools are removed.
- `chore(config)`: every tenant is on the new source; the switch is deleted.
- `refactor(service)`, `refactor(web)`, `refactor(worker)`: Sanity SDKs out.
- `chore`: `packages/studio` deleted.
- `refactor(db)`: the Sanity columns dropped.
- `chore(deploy)`: Sanity secrets, CSP entries and CI workflows removed.
- `docs`: `SPEC.md`, `CLAUDE.md`, the agent guides and the feature pages.

Total: about 203 PRs.

## Existing issues this changes

In the R1 milestone:

| Issue        | Effect                                                          |
| ------------ | --------------------------------------------------------------- |
| #8296        | Rewritten: no Studio invite or second sign-in to walk           |
| #8297        | The Sanity sign-in step drops out                               |
| #8304        | Walks the editor, not the Studio                                |
| #8300        | Draft preview and scheduled posts are re-tested on the new path |
| #8301        | "Send to subscribers" moves from the Studio to the post editor  |
| #8311, #8289 | The QA fixture seed targets Postgres                            |
| #5095, #5096 | Backups and the restore rehearsal cover one database only       |
| #5085        | Launch readiness loses its Sanity items                         |

Outside the milestone, made unnecessary: #8337, #5229, #5596, #5588, #7279,
#5232 with #5774, #7277 and #4035. Delivered by this work: #5185 with #5186
("Used on"). The roadmap's dev-to-production dataset copy for the marketing
and demo sites becomes a database copy.

## Testing

Each epic that changes a screen ships its flow spec in the same epic, tagged
for the session to run. A manual-test issue is filed only for what a spec
cannot judge: the look against the canvas, and phone layouts.
