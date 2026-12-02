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
  - apps/platform/src/utils/content-*/**
  - apps/platform/src/utils/localized-field-value/**
  - apps/platform/src/server/content-editor/**
  - apps/platform/src/server/content/**
  - apps/platform/src/constants/content-list.ts
  - apps/platform/src/utils/duplicate-content-document/**
  - apps/platform/src/components/shared/list-search/**
  - apps/platform/src/components/features/content-editor/**
  - apps/platform/src/app/**/content/**
epics: [8390]
---

# Content editor

## What it does

A site on the Postgres content source has no Studio. Its content is edited in
the platform itself, under a Content section of the sidebar. This page covers
the section, its routes, who may open them, each section's list and the form a
document opens in; the remaining field components and saving arrive with the
rest of epic #8390.

## Surfaces and routes

| Route                                       | Shows                                                   |
| ------------------------------------------- | ------------------------------------------------------- |
| `/dashboard/content/more`                   | The More page: one link row per section, with its blurb |
| `/dashboard/content/<section>`              | That section's list                                     |
| `/dashboard/content/<section>/<documentId>` | The document's editor                                   |
| `/dashboard/content/site-details`           | The site's `settings_site` document in the editor       |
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

## The list

- Topics, Tags, People, Reusable blocks and Links each list their documents in
  `ContentListView`: the section's title and description over a "New {type}"
  action, then a table of Title (a link to the editor), Status, Kind (Reusable
  blocks only), Languages, Updated and a row menu. Newest update first.
- New saves a draft with the type's defaults and a new id, then opens its
  editor. Reusable blocks' New is a menu of FAQ entry, Testimonial and
  Feature. Duplicate saves a draft copy of the current content (the draft if
  there is one) with a new id and every address (slug) field dropped, then
  opens it. A type that exists once or once per language offers neither, and
  the actions refuse it, as they refuse on an archived site.
- The toolbar's status filter (All, Published, Drafts, Changed, each with its
  count) and the search over titles live in the address (`?status=`,
  `?search=`, `?page=`), so a filtered list survives a reload and Back. The
  counts follow the search; the filter then narrows the rows.
- An empty section says "No {type} yet."; a search with no match names the
  search text, and a status filter with no match says "No {type} match this
  filter." Search also matches an untitled row's "Untitled {type}" wording.
- Languages are names in the locale's list format: for a shared document the
  site's live languages its translatable fields are not missing (the
  `missingLanguages` of `listContentDocumentRows`); for a per-language document
  its own language and its translations'.
- Updated reads "Today, {time}" for today, else the short date, in the
  viewer's time zone once the page has hydrated.
- More than 20 rows page, with "Showing {from}–{to} of {count}". Below `md` the
  rows stack, each value named by its column.
- The search box is the shared `ListSearch` block, which the tenants list uses
  too.

## The editor

- A document opens in the view its section names in `CONTENT_SECTION_EDITORS`
  (`apps/platform/src/constants/content-editor.ts`), which also lists each
  section's document types. Every section so far opens the standard view,
  `ContentEditorView`; a later section adds its own view by naming it there.
- The page loads the draft copy where there is one, else the published one. A
  document of another tenant, another section or in the trash is a 404, and so
  is a document path under Site details or Trash.
- The header shows the document's preview title ("Untitled {type}" when it has
  none) and its status: Draft (only a draft copy), Published (only a published
  copy) or Changed (both). Its actions row holds three slots that render
  nothing yet: the save status, More actions and Publish. Below `md` the
  Publish slot moves into a sticky bar at the foot of the screen.
- An archived site shows `ArchivedTenantNotice` and every field read-only.

### The form engine

- `ContentDocumentForm` renders a document from its content-model description
  (`@shinefold/config/content-model`): one card titled by the type for the
  fields with no fieldset, then a card per fieldset in the order their fields
  appear; a folded fieldset starts hidden behind a Show/Hide toggle. A type
  with groups shows a Content/Appearance switch above the cards. A nested
  object is a group of fields under an `h3`.
- `ContentDocumentFormProvider` holds the document, its problems and the change
  handler; `useContentDocumentForm` reads them. `ContentField` renders one
  field by its path, with its label, help, problem, hidden, read-only and lock
  rules, and the form renders every field through it, so a view that places
  fields itself behaves the same.
- `isHidden` and `isReadOnly` are evaluated on every change; a hidden field
  keeps its value.
- A switch reveals the fields that depend on it: a sibling in the same card
  that is hidden while the switch is off and shown while it is on renders
  indented under the switch (`fields/revealing-switch-field/`), not in its own
  place. The dependents are found by evaluating each sibling's `isHidden`
  with the switch off and on (`utils/switch-dependents/`). The switch carries
  `aria-expanded` and `aria-controls` naming the group; turning it off keeps
  the fields' values, and a locked or read-only switch leaves them as they
  are. A field whose named type is a module the plan leaves out,
  or whose feature is off, is locked with that reason.
- A `LOCALIZED` field reads and writes the default language's value, through
  `useContentField`, which takes the language from the provider.
- `validateContentDocument` runs on every change. A field's problem shows under
  it once the field has been left; a warning shows in `platform-warn`.
- Each field kind maps to one component in
  `content-document-form/field-kinds/field-kind-registry.ts`: string, text,
  number, URL, switch, dropdown, radio and segmented choices, and date. Slug,
  reference, both kinds of list, option tiles, image, rich text and code show
  locked with "You can edit this here soon." until their own tickets.
- A date field is a group named by its label, holding the browser's own date
  and time controls (side by side from `md`, stacked below it). It stores the
  ISO string of the chosen local moment; a day chosen without a time is kept at
  00:00. The hint names the editor's time zone ("Times are in {zone}."), read
  from `Intl` on the client, and an optional filled field offers "Clear".
- The validation context comes from the tenant on the server
  (`server/content-editor/build-content-model-context.ts`).

### Copy

Every label, help line, option name and problem message comes from the
`contentModel` namespace of the platform catalogues:

- `contentModel.<type>.title`, `contentModel.<type>.fieldsets.<name>`;
- `contentModel.<owner>.fields.<name>.label` and `.help`, where `<owner>` is the
  type, or the enclosing field's key for an inline object
  (`settings_site.fields.pricePeriodSuffix.fields.MONTH`); a named object type
  is keyed by its own name wherever it is used;
- `….options.<VALUE>` for a choice, except currencies, which take the
  browser's currency names;
- `….problems.<RULE_CODE>`, falling back to `contentModel.rules.<RULE_CODE>`.

A test walks every type reachable from `CONTENT_SECTION_EDITORS` and fails when
one of its keys is missing from any catalogue.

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
- The worker's daily trash sweep (`GET /api/content-trash-sweep`) deletes
  documents and images trashed more than 30 days ago; an image goes row first,
  then its Blob file, and a failed file delete is logged
  (`content_trash.file_delete_failed`) without stopping the rest. The same
  sweep deletes files under `tenants/<tenantId>/media/` uploaded more than a
  day ago that no asset row holds, paging through the Blob listing; brand and
  email logos under `tenants/` are left alone. Without `BLOB_READ_WRITE_TOKEN`
  it still expires documents and logs `content_trash.blob_not_configured`
  instead of the image steps.

## Entry points

- `apps/platform/src/server/auth/require-content-editor.ts`
- `apps/platform/src/components/features/content-editor/content-more-view/`
- `apps/platform/src/components/features/content-editor/content-list-view/`
- `apps/platform/src/server/content/create-content-document-action.ts`
- `apps/platform/src/server/content/duplicate-content-document-action.ts`
- `apps/platform/src/components/features/content-editor/content-editor-page/`
- `apps/platform/src/components/features/content-editor/content-document-form/`

## Tests and stories

Co-located tests cover the guard, the sidebar and breadcrumb entries, the More
view, both content layouts and More pages, the list routes, view, query,
filtering and New/Duplicate actions, the editor routes and view, the form
engine's behaviour and the catalogue's completeness.

## Related

- [Embedded Studio](embedded-studio.md) — what a Sanity site has instead.
- [Platform shell](platform-shell.md) — the sidebar and breadcrumb this adds to.
