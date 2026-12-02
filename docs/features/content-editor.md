---
title: Content editor
status: partial
layers: [platform, db]
code:
  - apps/platform/src/server/auth/require-content-editor.ts
  - apps/platform/src/constants/content-editor.ts
  - apps/platform/src/utils/can-edit-content/**
  - apps/platform/src/utils/content-editor-routes/**
  - apps/platform/src/utils/content-crumbs/**
  - apps/platform/src/utils/content-section-copy/**
  - apps/platform/src/components/features/content-editor/**
  - apps/platform/src/app/**/content/**
epics: [8390]
---

# Content editor

## What it does

A site on the Postgres content source has no Studio. Its content is edited in
the platform itself, under a Content section of the sidebar. This page covers
the section, its routes and who may open them; the list table, the form engine
and saving arrive with the rest of epic #8390.

## Surfaces and routes

| Route                                       | Shows                                                   |
| ------------------------------------------- | ------------------------------------------------------- |
| `/dashboard/content/more`                   | The More page: one link row per section, with its blurb |
| `/dashboard/content/<section>`              | That section's list (not built yet)                     |
| `/dashboard/content/<section>/<documentId>` | The document's editor (not built yet)                   |
| `/tenants/{tenantId}/content/…`             | The same pages for an operator                          |

- The sidebar's Content section on a Postgres site holds More, in the
  expanded sidebar, the collapsed rail and the phone drawer alike. A Sanity
  site keeps its Studio item there instead, and has no More.
- More stays the current sidebar item on every content page.
- The More page lists Topics, Tags, People, Reusable blocks, Links, Site
  details and Trash, in that order (`MORE_CONTENT_SECTIONS`).
- The topbar breadcrumb carries the path: Dashboard / More on the More page,
  and Dashboard / More / Topics on a section, with More linked. The operator
  breadcrumb ends the same way after the tenant's name.

## Data

The sections are `CONTENT_SECTION` in
`apps/platform/src/constants/content-editor.ts`. Whether a tenant is on the
Postgres source is `@shinefold/db`'s `isPostgresContentSource`.

## Constraints and invariants

- `requireContentEditor(tenantId)` wraps `requireTenantMembership` and admits
  an OWNER or EDITOR membership, or an operator's virtual membership, on a
  Postgres tenant. Anything else — a reader, any viewer of a Sanity site — is
  `notFound()`.
- Both content layouts call the guard, and so does every content page, since
  client-side navigation keeps a layout without re-running it.
- The sidebar shows More only to a viewer the guard admits
  (`canEditContent`), so a reader never sees a link that 404s.
- `requireDashboardContentEditor()` checks the dashboard's already resolved
  tenant and membership, so the dashboard sidebar and its gate read the same
  role.
- An archived tenant fails `requireTenantMembership`, so its operator content
  routes answer 404, and the operator sidebar offers no More there.

## Entry points

- `apps/platform/src/server/auth/require-content-editor.ts`
- `apps/platform/src/components/features/content-editor/content-more-view/`

## Tests and stories

Co-located tests cover the guard, the sidebar and breadcrumb entries, the More
view, and both content layouts and More pages.

## Related

- [Embedded Studio](embedded-studio.md) — what a Sanity site has instead.
- [Platform shell](platform-shell.md) — the sidebar and breadcrumb this adds to.
