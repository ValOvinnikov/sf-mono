# Own CMS: rules, roles and limits design

The design behind epic #8396, "the editor enforces what the Studio enforced". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; it builds on the editor foundation (`docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`), the content model's rules (`docs/superpowers/specs/2026-12-01-own-cms-content-model-design.md`) and the store (`docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`).

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from three of its boards: `#artboard-ModulePicker` (the "Fix 2 things before publishing" dialog, which lookup problems join), `#artboard-SiteParts` (the refused redirect loop, the "still linked" delete refusal, the Trash table's owner-only actions) and `#artboard-Templates` (the "Owners only" note). Layout, elements, states and copy come from the boards; sizes, radii, type, colours and component choice come from the foundation design's inventory and `platform-ui-practices`, which win wherever a board differs.

Everything here applies to a tenant whose `content_source` is `POSTGRES`. A Sanity tenant keeps the Studio and behaves as today.

## What this epic delivers

- Publish runs the 17 rules that look at other documents, and the plan gate on modules, with each message at its field.
- Publishing a moved landing page writes its redirects with the publish, and an automatic redirect is read-only.
- Delete and unpublish are refused for a document in use, listing where, and never offered for a page that exists once per language or a singleton.
- The Editor role's limits, enforced in every content Server Action and shown in every content screen.
- Audit events for publish, unpublish, move to trash, restore, delete forever and empty trash.
- "Remove sample content" works on a Postgres site again; the Sample badge itself is the posts epic's (#8394).
- One unadvertised content ceiling for every plan: a warning finding at 80%, and creation refused at the limit.

## Rules at publish

### The flow

The foundation's Publish (#8416) runs `validateContentDocument` on the server and refuses with `INVALID` and the problems when any is an error. Pages, templates, Navigation, Footer and posts publish through the pages epic's publish with sections (#8393), which validates and publishes a set of documents in one write. This epic adds a second step to both server checks, for every document in the set, after the pure rules and before the write:

1. Collect the lookup codes the document's description names, with the level the description gives each.
2. Run each code's function from `@shinefold/db`'s `contentRules` map (#8375, #8376) with the tenant id, the draft, and the values a function reads from the caller (the default and live languages).
3. Run the plan gate (below).
4. Merge the problems with the pure ones. Any error refuses the publish with `INVALID`; warnings alone let it through and come back with `SUCCESS`.

The pure rules still run in the form after each change. The lookup rules run only at publish, because each is a database read: the form shows their problems under their fields once Publish has returned them, and a problem clears from its field when that field changes, since the form cannot re-check it. Warnings returned with a successful publish stay under their fields the same way.

A lookup that throws (a database failure) refuses the publish as a server error with "Couldn't check this {type} before publishing. Try again." and logs the failure. The Studio let a failed check pass; publishing something unchecked is the worse outcome, and a retry costs a click.

### The 17 lookup rules and where their messages appear

The message is a catalogue string under `contentModel.rules.<CODE>`, or `contentModel.<type>.<fieldPath>.<CODE>` where a type words it differently. The English is today's Studio message. "Document" in the field column means the problem has no field: it shows as an error `Alert` under the editor header and as a dialog item that names the type alone and moves focus to the top of the form.

| Code                                      | Types                                                   | Field                                         | Level   | English                                                                                                                        |
| ----------------------------------------- | ------------------------------------------------------- | --------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ONE_PER_LANGUAGE`                        | Home, the five indexes, the cookie statement            | Document                                      | Error   | There's already a {type} in {language}.                                                                                        |
| `SLUG_UNIQUE_IN_LANGUAGE`                 | Post, topic page, tag page, privacy and legal documents | `slug`                                        | Error   | Another {type} in {language} already uses this address.                                                                        |
| `LANDING_SLUG_UNIQUE_AMONG_SIBLINGS`      | Landing page                                            | `slug`                                        | Error   | Another page under the same parent already uses this address.                                                                  |
| `LANDING_PARENT` (cycle)                  | Landing page                                            | `parent`                                      | Error   | A page can't sit beneath itself or one of its own sub-pages. Choose a different parent.                                        |
| `LANDING_PARENT` (language)               | Landing page                                            | `parent`                                      | Error   | The parent page must be in the same language as this page.                                                                     |
| `LANDING_PARENT` (depth)                  | Landing page                                            | `parent`                                      | Error   | Pages nest at most {max} levels deep, counting this page and any pages beneath it. Choose a parent higher up.                  |
| `SETTING_MATCHES_DEFAULT_LANGUAGE`        | Landing page                                            | Each section-navigation switch                | Warning | "{field}" is set differently from its {language} page.                                                                         |
| `TEMPLATE_MATCHES_DEFAULT_LANGUAGE`       | Every page type with a template                         | `template`                                    | Warning | This page uses a different template from its {language} page.                                                                  |
| `UNIQUE_LEGAL_PAGE_KIND`                  | Privacy and legal documents                             | `kind`                                        | Error   | There's already a published {kind} page in {language}. Only Other pages can share a kind.                                      |
| `UNIQUE_TAXONOMY_REFERENCE`               | Topic page, tag page                                    | `topic`, `tag`                                | Error   | Another {type} in this language already shows this {term}. Each {term} has one page per language.                              |
| `TERM_HAS_PAGE`                           | Topic, tag                                              | Document                                      | Error   | No {type} page shows this {term} yet.                                                                                          |
| `REDIRECT_SOURCE_NOT_CHAINED` (duplicate) | Redirect                                                | `source`                                      | Error   | Another redirect already starts from this address. Edit that one instead.                                                      |
| `REDIRECT_SOURCE_NOT_CHAINED` (sent here) | Redirect                                                | `source`                                      | Error   | Another redirect sends visitors to this address. Point that one straight at the new address instead of chaining two redirects. |
| `REDIRECT_SOURCE_NOT_CHAINED` (a loop)    | Redirect                                                | `source`                                      | Error   | This would send {destination} to {source} and back again. Change one of them.                                                  |
| `REDIRECT_DESTINATION_NOT_CHAINED`        | Redirect                                                | `destination`                                 | Error   | This address is itself redirected. Send visitors to the final address instead of chaining two redirects.                       |
| `REDIRECT_DESTINATION_PUBLISHED`          | Redirect                                                | `destination`                                 | Error   | No page is published at this address in this language. Publish the page first, or send visitors to an address that exists.     |
| `REDIRECT_SOURCE_NOT_SHADOWED`            | Redirect                                                | `source`                                      | Warning | A page is published at this address, so visitors see that page and this redirect does nothing.                                 |
| `AUTOMATIC_REDIRECT_UNCHANGED`            | Redirect (automatic)                                    | `source`, `destination`                       | Warning | This redirect was created automatically when a page moved. Changing it can break old links.                                    |
| `NEWEST_FEATURED_HAS_CANDIDATE`           | Blog hero, featured post module                         | The mode field                                | Error   | No published post is marked Featured, so this {target} would show nothing.                                                     |
| `PINNED_POST_TRANSLATED`                  | Blog hero                                               | The pinned post                               | Warning | The pinned post has no {languages} version, so this hero won't show on {languages} pages.                                      |
| `TAXONOMY_LIST_MATCHES_KIND`              | Topics and tags index pages and templates               | The taxonomy-list module's place in `modules` | Error   | This {page} lists {kind}; the module is set to {other kind}.                                                                   |

The loop wording is the board's (`#artboard-SiteParts`, the third Redirects row, marked on From): the redirect that sends visitors to this one's source starts at this one's destination. The Studio reports it as two separate chain messages; here it is a case of `REDIRECT_SOURCE_NOT_CHAINED` told apart by a param, and the destination's own chain problem is still reported beside it, as in the Studio. #8376's function must return that case. The 17 codes are the ones the content model names; the table has more rows because several codes have cases.

The redirect rows appear on the Redirects screen that #8393 builds, at the field of the row being edited, as the board draws.

### The plan gate

`MODULES_ENTITLED` is a pure rule at warning level: a module of a pack outside the plan stays saved and the site does not show it. The brief keeps that for a module already on a page and refuses adding one. At publish, the server compares the draft with the published copy: a `MODULES_ENTITLED` problem on a module reference whose `_key` is not in the published copy's same array is raised to an error with "{module} is part of the {plan} plan. Remove it, or upgrade to publish it." A reference already published stays a warning. A module that needs a feature switched on (newsletter, contact form) stays a warning in both cases, since the owner can switch it on. The same applies to a template's modules. The module picker's locks (#8393) stop most of these before publish; this is the server's guarantee.

## Redirects when a landing page moves

Today the Studio wraps a landing page's Publish (`packages/studio/src/document-actions/with-landing-redirects/`): before publishing it plans redirects from the page's old address (`plan-landing-redirects`) and writes them in one Sanity transaction (`apply-landing-redirects`), and a failed write cancels the publish with "Not published".

### Where the planning goes

`planLandingRedirects` is already pure. It moves, with the two path helpers in `apply-landing-redirects.ts` (`toPath`, `descendantPaths`) made pure exports, to `packages/config/src/content-model/landing-redirects/`, exported from `@shinefold/config/content-model`. The Studio imports it from there until cutover, so there is one copy. The GROQ placement query stays in the Studio.

### The read and the write

| Step                                                                                                                                                                                        | Owner                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Read the placement: the published copy's ancestor chain, the new parent's chain, the descendants' slugs to the nesting limit, and the redirects in the page's language with their revisions | `@shinefold/db`, one read function reusing the ancestor-chain helper from #8375                                                           |
| Plan: from and to paths, prefix when the page has descendants, which redirects to create, rebase or remove                                                                                  | `@shinefold/config/content-model`, pure                                                                                                   |
| Write the publish and the plan together                                                                                                                                                     | `@shinefold/db`, the publish-together statement from #8393 (which #8405's single publish also runs through) extended with redirect writes |

The database driver has no interactive transactions, so the write goes as the publish does: one statement (or one non-interactive batch, if that is what the store's publish settled on). It publishes the landing page at its revision, with any sections published alongside it, creates the automatic redirect as a published document (`isAutomatic: true`, `status: PERMANENT`, the page's language), sets each rebased redirect's destination at the revision read, hard-deletes each removed redirect at the revision read, and raises `content_version` once. If any revision has moved, nothing is written and the publish returns "changed elsewhere" for the page, or, for a redirect that moved, a retryable failure. A failure shows "Not published. The redirect from this page's old address couldn't be saved. Try publishing again." and publishes nothing, as the Studio does.

After the write, the platform tells the site about the page as any publish does, and about each created, changed or removed redirect (`create`, `update`, `delete`), so the redirect map is purged.

### The automatic redirect on the Redirects screen

The content model makes an automatic redirect's fields read-only (`isReadOnly` reads `isAutomatic`, #8374). The Redirects screen is the pages epic's (#8393), which draws the automatic row as the board does (an "Automatic" badge, "when the page moved, {date}", "Read-only") and opens it read-only with Delete kept for the owner. This epic adds no screen of its own there.

## Delete and unpublish guards

### Types that are never deleted or unpublished

A content type whose `documentKind` is `SINGLETON` (the three settings) or `ONE_PER_LANGUAGE` (home, the five indexes and the cookie statement) is permanent: no role can delete, duplicate or unpublish it, and no New is offered for it. The content model marks it by its `documentKind`; nothing is added to the descriptions. A helper in `@shinefold/config/content-model`, `isPermanentContentType(type)`, answers it, so the Server Actions and every screen ask the same question. The cookie statement is one of these; the page tree's "locked" look for it is #8393's.

### A document in use

| Case                                                                                      | Blocks delete | Blocks unpublish           |
| ----------------------------------------------------------------------------------------- | ------------- | -------------------------- |
| A strong reference from the draft or published copy of another document outside the trash | Yes           | Only from a published copy |
| A weak reference (`_weak: true`)                                                          | No            | No                         |
| A reference from a `translation.metadata` document                                        | No            | No                         |
| A reference from a document in the trash                                                  | No            | No                         |
| A reference from the document to itself                                                   | No            | No                         |

The referrers come from the pages epic's uses function (#8393, over #8345's references), which already leaves out the trash, the document itself and `translation.metadata`; each referrer's copies are read with the store's get (#8344). The platform walks a referrer's JSON for the reference to find its field path and whether it is weak. The check and the delete are separate statements: a reference added between them leaves a dangling reference, which the site already treats as a missing document.

The refusal is a dialog (`AlertDialogShell`, `alertdialog`), titled ""{title}" is still linked", with "Remove these links first, then delete it." (or "…then unpublish it."), a bordered list of places, each a `TextLink` "{where} · {field}" that opens that document's editor at the field, and a full-width "Close". `{where}` is the referrer's preview title, or its type's name for a singleton ("Menu"); `{field}` is the field's catalogue label. Opening a link closes the dialog. The Server Action refuses with `REFUSED` `IN_USE` and the list, so the dialog shows the same thing whether the check happened before or after the person pressed Delete.

Media in use is #8392's: the same lookup answers for an asset id, and the media epic builds its own refusal.

## Roles

### What each role may do

An operator viewing a tenant acts as its Owner (`viewer.canManage`). A Reader has no content access (#8411's guard). "Owner" below means `canManage`.

| Section or action                                                                         | Editor        | Owner |
| ----------------------------------------------------------------------------------------- | ------------- | ----- |
| Posts: create, edit, publish, unpublish, discard, delete to trash                         | Yes           | Yes   |
| Pages: create, edit, publish, discard                                                     | Yes           | Yes   |
| Pages: delete, unpublish                                                                  | No            | Yes   |
| Modules, reusable blocks, topics, tags, people, links: everything short of delete forever | Yes           | Yes   |
| Media: upload, edit, delete to trash (#8392's screens)                                    | Yes           | Yes   |
| Templates, navigation, footer, redirects, site details                                    | View only     | Yes   |
| Restore from trash                                                                        | Yes, any item | Yes   |
| Delete forever, empty trash                                                               | No (#8418)    | Yes   |
| Remove sample content                                                                     | No            | Yes   |

The brief lists links with neither role's limits; they are reusable like topics and tags, so an Editor may edit them. "Pages" are the types of the Pages section other than posts; posts are `page_post`. Restore follows the brief's "Restore from trash: Yes" without exception: restoring brings back what was there and cannot do harm the Owner did not already allow.

### Enforcement

- A pure function in `apps/platform/src/utils/content-permissions/` takes the viewer and a content type and answers each action (edit, publish, unpublish, discard, delete, duplicate, create). It reads the owner-only sections from `apps/platform/src/constants/content-editor.ts` (the section-to-types map #8411 adds), the Pages section's types for the page limits, and `isPermanentContentType`.
- Every content Server Action asks it after `requireContentEditor` and refuses with `REFUSED` and an `OWNER_ONLY` reason: create, duplicate, save draft, publish, keep mine as a copy, unpublish, discard and move to trash. Restore asks nothing beyond the guard. The reference picker's candidate list is a read and is not limited.
- The editor reads `viewer` from the guard's result, never `membership.role` (an operator's virtual membership has the OWNER role) and never `viewer.isOwner` (which leaves operators out).

### What the Editor sees

| Screen                                                                                              | Editor's view                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar and More (#8411)                                                                            | Unchanged: Templates, Navigation, Footer, Redirects and Site details stay listed, since an Editor may view them                                                                                     |
| An owner-only section's list (#8414)                                                                | No New, no row menu; an info `Alert` under the header: "Only the site owner can change {section}."                                                                                                  |
| An owner-only document's editor (#8412, and #8393's template editor, Navigation, Footer, Redirects) | Every control in its read-only look, no Publish, no More actions, no save status, no "Add section"; the same `Alert`. This is the Templates board's "An editor sees this page without the controls" |
| A page's editor and the page tree (#8393)                                                           | Delete and Unpublish left out of More actions and the row menu; "Only the site owner can delete or unpublish pages." as a muted note at the foot of the More actions menu                           |
| A post's editor and the Posts list (#8394)                                                          | Everything, Delete included                                                                                                                                                                         |
| Trash (#8418)                                                                                       | Unchanged: Restore only, and the note "Only the owner can delete items for good."                                                                                                                   |
| Dashboard sample-content card                                                                       | Not shown (already owner-only)                                                                                                                                                                      |

Left out, not locked, in menus: a menu of greyed items is noise, and the note says why. On a whole screen the Editor cannot change, the read-only look and one notice follow the archived-site pattern in `platform-ui-practices`.

## Audit events

Recorded with `recordAuditEvent` after the write succeeds, never on a refusal or a failure.

| Action                    | When             | `details`                                                                                       |
| ------------------------- | ---------------- | ----------------------------------------------------------------------------------------------- |
| `CONTENT_PUBLISHED`       | A publish        | `documentId`, `documentType`, `isFirstPublish`, and for a moved landing page `redirectsCreated` |
| `CONTENT_UNPUBLISHED`     | An unpublish     | `documentId`, `documentType`                                                                    |
| `CONTENT_TRASHED`         | A move to trash  | `documentId`, `documentType`, `wasPublished`                                                    |
| `CONTENT_RESTORED`        | A restore        | `documentId`, `documentType`                                                                    |
| `CONTENT_DELETED_FOREVER` | A delete forever | `documentId`, `documentType`                                                                    |
| `CONTENT_TRASH_EMPTIED`   | Empty trash      | `count`                                                                                         |

- Target type `CONTENT`, and `targetId` the tenant id. A document id is unique only within a tenant (`settings_site` exists in every tenant), so it cannot be a target id on its own; it goes in `details`.
- No title in `details`: titles can name people, and `audit_events` holds no personal field.
- Discard changes and saving a draft are not recorded: neither changes what readers see.
- No page lists `CONTENT` events yet, as none lists `SITE_CONFIG` events. Adding the actions still adds their activity labels and icons, because the activity list's maps must cover every action.
- The trash-expiry cron (#8410) deletes without an actor and records nothing; its count is in its log line.

## Sample content

### Marking

The Sample badge is the posts epic's (#8394): a document whose id begins `STARTER_DOCUMENT_ID_PREFIX` (`starter.`) carries it in every content list and its editor's header, as the Studio marks it, by id alone. This epic keeps only removal.

Removal still needs to know which samples a person has edited: a starter document holding a draft, or saved by a person (`updated_by` set, #8404), is edited and kept. The seeds and the growth layer write without `updated_by`, so they never mark a sample edited.

### Removal

The dashboard's sample-content card and its action stay as they are for a Sanity site. For a Postgres site:

- `sampleContentFor` stops hiding the card (#8386 hid it).
- The action still calls the worker's `POST /api/sample-content/remove`, which accepts a writable Postgres tenant (#8383 kept it refusing one).
- The worker unit branches on the source. For Postgres it reads the starter documents and their referrers with `@shinefold/db`, runs the same planner (`apps/worker/src/utils/sample-content/plan-sample-content-removal.ts`), given the edited ids instead of computing them from Sanity timestamps, and writes the plan with one `@shinefold/db` function.
- Edited means saved by a person (`updated_by` set) or holding a draft.
- The write, as one statement at the revisions read: removes the planned array members (a template's modules, the navigation's items) from both the draft and the published copy of each referrer, hard-deletes the removable starter documents, and raises `content_version` once. A revision that moved writes nothing, and the worker answers as a failure the owner can retry.
- Removed means deleted for good, as today; twenty sample documents in Trash would be clutter, and they are starter copies the owner never edited.
- The worker's answer gains, per changed published document, its published copy before and after, so the platform action calls `/api/revalidate-content` for each (`delete` for a removed one, `update` for an unlinked referrer) in parallel, logging a failure without changing the result.

## The content ceiling

- **What counts:** a tenant's pages and posts outside the trash, each language its own document: the rows whose `language` column is set (the store sets it for the 13 page types only).
- **The ceiling:** 2,000, for every plan, never shown in plans or pricing. The number holds until heavy site queries move to SQL; it lives in `@shinefold/config` as a constant with its rationale, since the platform and the worker both read it.
- **Warning:** the worker's daily `document-cap-sweep` counts every Postgres tenant in one grouped query and opens a `DOCUMENT_COUNT_CHECK` / `CONTENT_CEILING_APPROACHING` WARNING finding at 80% (1,600) with `documentCount` and `contentCeiling` as `details`, and resolves it below 80%. A Sanity tenant keeps the FREE-plan Sanity document cap check as it is; the cutover removes that branch.
- **Refusal:** creating a page or post (New, Duplicate, Keep mine as a copy, and a new translation from #8395) is refused at the ceiling with `REFUSED` `AT_CEILING`: "This site holds as many pages and posts as it can. Delete some to make room, or contact support." The check and the create are separate statements, so two creates at once can pass the ceiling by one; it is a soft ceiling.
- Media storage has its own allowance (#8392) and is not counted here.

## Copy

All copy is in the five platform catalogues (en, nl, fr, de, es). Rule messages live under `contentModel.rules.<CODE>` with any per-type wording under `contentModel.<type>.<fieldPath>.<CODE>`; everything else under `contentEditor`. The English for each ticket is listed in it.

## The element inventory

| Element                               | Board                          | Built as                                                                                                                                                                                 | States                                                                    |
| ------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Publish problems dialog, lookup items | ModulePicker                   | The foundation's dialog; a lookup item is the same `platform-bad-weak` item with a `TextLink` "{card} · {field}", or the type name alone for a document problem                          | Error items; warnings never listed                                        |
| Lookup problem under a field          | ModulePicker (pattern)         | `FormField` error (error) or the warning line (`platform-warn`)                                                                                                                          | Shown after Publish returns; cleared when the field changes               |
| Document-level lookup problem         | none                           | Error `Alert` under the header                                                                                                                                                           | Shown after Publish returns; cleared on the next publish attempt          |
| Check failed                          | none                           | `toast.error` "Couldn't check this {type} before publishing. Try again."                                                                                                                 |                                                                           |
| Plan-gate error                       | ModulePicker (pattern)         | A problem on the module's row in "Sections on this page", as the sortable list's error row                                                                                               | New module outside the plan: error; already published: warning            |
| Redirect write failed                 | none                           | `toast.error` "Not published. The redirect from this page's old address couldn't be saved. Try publishing again."                                                                        |                                                                           |
| Refused redirect loop row             | SiteParts                      | The row's From field invalid (`platform-bad-line`), the row on `platform-bad-weak`, the message in `platform-bad` across the last cells                                                  |                                                                           |
| Automatic redirect editor notice      | none                           | Info `Alert`                                                                                                                                                                             |                                                                           |
| "Still linked" dialog                 | SiteParts                      | `AlertDialogShell`; title, description, a bordered `ul` of `TextLink` rows split by `platform-line-2`, full-width "Close" (stacked full width below `md`, as the shell lays out actions) | Delete wording; unpublish wording                                         |
| Trash, owner's and editor's view      | SiteParts                      | #8418's table, unchanged                                                                                                                                                                 | Owner: Restore, Delete forever, Empty trash; Editor: Restore and the note |
| Owner-only notice                     | Templates                      | Info `Alert` under `PageHeader`                                                                                                                                                          | Editor only                                                               |
| Owner-only document                   | Templates                      | The form with every control read-only; no Publish, More actions, save status or Add section                                                                                              | Editor only                                                               |
| Page delete note                      | none                           | Muted `Text variant="meta"` at the foot of More actions                                                                                                                                  | Editor on a page                                                          |
| Sample-content card                   | none (existing dashboard card) | The existing `SampleContentCard`                                                                                                                                                         | As today, now for Postgres sites too                                      |
| Ceiling refusal                       | none                           | `toast.error` with the ceiling copy                                                                                                                                                      |                                                                           |

## What stays out

- The module picker's plan and feature locks, the page tree's locked cookie statement, the Redirects screen with its automatic and manual rows (#8393).
- The Sample badge (#8394).
- Media's in-use refusal, media trash and the storage allowance (#8392).
- A new translation's creation flow (#8395); this epic only adds the ceiling check to it.
- Showing `CONTENT` audit events on an operator page.
- Removing the Sanity document-cap branch, the Studio's redirect action and badge (#8397).
