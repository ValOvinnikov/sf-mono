---
title: Content editor
status: partial
layers: [platform, db]
code:
  - apps/platform/src/server/auth/require-content-editor.ts
  - apps/platform/src/constants/content-editor.ts
  - apps/platform/src/constants/content-section-editors.ts
  - apps/platform/src/constants/post-editor.ts
  - apps/platform/src/utils/can-edit-content/**
  - apps/platform/src/utils/content-editor-routes/**
  - apps/platform/src/utils/content-crumbs/**
  - apps/platform/src/context/document-crumb-provider/**
  - apps/platform/src/context/content-language-provider/**
  - apps/platform/src/constants/content-language.ts
  - apps/platform/src/utils/use-content-language-tag-param/**
  - apps/platform/src/utils/content-section-copy/**
  - apps/platform/src/utils/content-*/**
  - apps/platform/src/utils/link-page-languages/**
  - apps/platform/src/utils/localized-field-value/**
  - apps/platform/src/utils/localized-field-notes/**
  - apps/platform/src/utils/untranslated-field-counts/**
  - apps/platform/src/utils/text-excerpt/**
  - apps/platform/src/server/content-editor/**
  - apps/platform/src/server/content/**
  - apps/platform/src/constants/content-list.ts
  - apps/platform/src/utils/duplicate-content-document/**
  - apps/platform/src/utils/redirect-list-entry/**
  - apps/platform/src/components/shared/list-search/**
  - apps/platform/src/components/features/content-editor/**
  - apps/platform/src/app/**/content/**
  - apps/platform/src/app/api/content/media-upload/**
  - apps/platform/src/server/content/media/**
  - apps/platform/src/server/uploads/**
  - apps/platform/src/constants/media.ts
  - apps/platform/src/constants/blob.ts
  - apps/platform/src/server/blob/put-public-blob.ts
  - apps/platform/src/utils/refused-outcome/**
  - apps/platform/src/utils/media-*/**
  - apps/platform/src/constants/page-tree.ts
  - apps/platform/src/utils/page-tree*/**
  - apps/platform/src/utils/use-new-content-document/**
  - apps/platform/src/components/shared/sortable-rows/**
  - apps/platform/src/utils/format-byte-size/**
  - apps/platform/src/constants/focal-point.ts
  - apps/platform/src/utils/draft-save-state/**
  - apps/platform/src/utils/use-draft-retry/**
  - apps/platform/src/constants/focusable.ts
epics: [8390, 8392, 8395]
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
| `/dashboard/content/footer`                 | The site's `settings_footer` document in its editor     |
| `/dashboard/content/media`                  | Media: the site's images, uploaded and opened           |
| `/dashboard/content/modules`                | Modules: every module, grouped by kind, with its pages  |
| `/dashboard/content/more`                   | The More page: one link row per section, with its blurb |
| `/dashboard/content/navigation`             | The site's `settings_navigation` document in its editor |
| `/dashboard/content/pages`                  | The site's pages as a tree                              |
| `/dashboard/content/pages/guides/<id>`      | A guide: its sidebar, with the chosen page previewed    |
| `/dashboard/content/<section>`              | That section's list                                     |
| `/dashboard/content/<section>/<documentId>` | The document's editor                                   |
| `/dashboard/content/site-details`           | The site's `settings_site` document in the editor       |
| `/dashboard/content/templates`              | Every template, with its kind and how many pages use it |
| `/dashboard/content/trash`                  | Trash: deleted documents and images, kept for 30 days   |
| `/tenants/{tenantId}/content/…`             | The same pages for an operator                          |

- The sidebar's Content section on a Postgres site holds Pages (`BOOK`), Posts
  (`PEN`), Modules (`LAYERS`), Templates (`GRID`), Media (`CAMERA`), Navigation
  (`MENU`) and then More, in the expanded sidebar, the collapsed rail and the
  phone drawer alike. The sections with their own
  sidebar row are `CONTENT_NAV_SECTIONS` (`constants/content-nav.ts`), in
  sidebar order. A Sanity site keeps its Studio item there instead, and has
  none of them.
- More stays the current sidebar item on every content page except those
  sections and their editors, where the section's own row is current.
- The More page lists Topics, Tags, People, Reusable blocks, Links, Footer,
  Redirects, Site details and Trash, in that order (`MORE_CONTENT_SECTIONS`, `constants/content-nav.ts`),
  each 64px row led by its icon in a 32px `platform-pill-neutral` tile
  (`MORE_CONTENT_SECTION_ICONS`: `HASH`, `TAG`, `USER`, `LAYERS`, `LINK`,
  `MENU_ROWS`, `REDIRECT`, `BROWSER`, `TRASH`). The page is titled "More", described as
  "The rest of your site's content, and what you deleted." Each row but Footer
  and Site details shows, right of its text and before the chevron, how many items its
  section holds ("6 topics", "2 items"), in 12px `platform-muted`: Topics,
  Tags, People, Reusable blocks, Links and Redirects count their live
  (not trashed) documents in one grouped query per page load
  (`countContentDocumentsByType`), and Trash counts its documents and images
  as the lists' trash link does (`loadContentTrashCount`); a section with none
  shows 0.
- The lists under More (Topics, Tags, People, Reusable blocks, Links,
  Redirects) carry a back link, "← More", above their header, on the
  dashboard and operator routes alike; Pages, Posts, Modules and Media do not.
- The topbar breadcrumb carries the path, starting at Overview (the sidebar's name for the dashboard home): Overview / More on the More page,
  Overview / More / Topics on a section, with More linked, and Overview /
  Pages, Overview / Posts, Overview / Modules or Overview / Media on a section with its own sidebar row. In a document's editor the
  section is linked and the document's title follows it (Overview / More /
  Links / "Instagram", Overview / Pages / "About"), the title tracking the
  title field as it is typed; the editor hands it to the topbar through
  `DocumentCrumbProvider` (`context/document-crumb-provider/`). On a phone the
  trail shortens to … / Links / "Instagram". The operator breadcrumb ends the
  same way after the tenant's name. The Site details and Footer editors' titles
  are their section's name, "Site details" and "Footer".

## The content language

- On a site with an additional language, every content list, the Pages tree,
  the guide screen and every editor show a language switcher in their header: a secondary
  button with the current language's name, before New on a list and after the
  save status, before Preview, More actions and Publish, in an editor. Below `md` it
  stays in the header. A site storing no additional language shows none and
  ignores the parameter below.
- The menu lists the offered languages — the default, then the stored
  additional ones in their order — each a radio item checked when current,
  described "Default language" or, past the plan's limit, "Kept, not live on
  your plan". A screen can add a further description per language.
- The choice lives in the address as `?language=<tag>`, the BCP 47 tag
  (`?language=nl`); the default language is never written, and an unknown or
  not offered tag reads as the default. Choosing replaces the address without
  a history entry, marks the trigger busy and shows a spinner beside it until
  the page has re-rendered; the spinner's space is kept while idle, so nothing
  beside the trigger moves. The page reads the parameter on the server
  (`resolveContentLanguageState`), so the first render is already in that
  language, and hands the current, default, offered and live languages to the
  screen through `ContentLanguageProvider`.
- Every link a content screen builds keeps the parameter: list row titles, the
  list's status filter, search and paging, the Pages tree's titles, the More
  hub's section links, an editor's Back link and the redirects after Move to
  trash or a trashed changed-elsewhere draft, and the topbar's content crumbs.
  Sidebar items do not, so they open in the default language.
- While a kept language is chosen, a warning sits under the header, announced
  as a status: "{language} isn't live on your plan", with See plans for the
  Owner.
- A content list follows the chosen language ("The list"); so does the Pages
  tree, which shows that language's pages and, for each page with no version
  in it, the default language's in its place (under its parent's version in
  the chosen language), reading "{language} missing" in its Languages and
  opening in the chosen language, where the editor offers to create that
  version; on a site with one language it shows no Languages column.
  New, a new guide and a new sub-page start in the chosen language, and every
  new document, a duplicate included, opens with `?language=`.
- An editor of a page that exists once per language (`TRANSLATED_PAGES`)
  shows the page in its own language when the address carries no
  `?language=`, so a link that names none (Duplicate, "Used on", the in-use
  dialog) opens the page it points at. Only a `?language=` naming another
  language redirects to that language's version (found by type and language
  for Home, the indexes and the cookie statement, and through the translation
  group otherwise), carrying the parameter, or shows the no-version state in
  place of the form. There the switcher always writes `?language=`, the
  default included, and its Back link keeps the page's language. It
  describes each language with no version "Not translated yet" and each whose
  version is in the trash "In the trash".
- The no-version state (`translation-missing/`) keeps the page header with the
  open page's title and the switcher, and nothing else in it, above a card:
  "There's no {language} version yet." / "Readers who choose {language} don't
  see it." with a primary "Create {language} version" and its hint "It starts
  as a copy of the {source} version and is saved as a draft."; for a version
  in the trash "The {language} version is in the trash." / "Restore it from
  Trash to keep working on it." with "Open Trash"; for the cookie statement,
  which the worker writes per language, "The {language} cookie statement is
  being added." / "It appears here a few minutes after the language is
  added." with no action. An archived site shows no action, and in place of
  the plan and upgrade notice it shows the archived notice.
- "Create {language} version" (`create-translation-action.ts`, `CREATE` in
  `canTakeContentAction`, so Owner and
  Editors alike, hidden and refused on an archived site) copies the open version's draft,
  else its published copy, under a new id with the chosen `language`, giving
  each field marked `isCopiedToTranslation: false` its default and keeping the
  address, and saves it as a draft linked into the page's translation group.
  Templates have no language versions, so the new version takes the template
  of the page's default-language version, or the open version's when there is
  none, which keeps it publishable and clear of
  `TEMPLATE_MATCHES_DEFAULT_LANGUAGE`.
  It then opens the new version's editor in that language. When someone
  already created that language it opens theirs and writes nothing; when that
  version is in the trash the screen shows the trash state. A failure toasts
  "Couldn't create the {language} version." and logs
  `content_editor.create_translation_failed`.
- An editor of a shared document or a singleton shows and edits the chosen
  language's value of every per-language field ([Per-language
  fields](#per-language-fields)); every other field is shared by all
  languages. Its switcher describes each other language with a missing value
  "{count} fields not translated", counted by the content model's
  `findMissingLocalizedPaths` (`utils/untranslated-field-counts/`).

## The list

- Posts, Topics, Tags, People, Reusable blocks and Links each list their
  documents in `ContentListView`: the section's title and description over a
  "New {type}" action, then a table of Title (plain medium-weight text,
  underlined on hover, that opens the editor), Status,
  Kind (Reusable blocks only), Topic (Posts only), Languages, Updated and a row
  menu. Newest update first.
- A starter document (its id starts with `STARTER_DOCUMENT_ID_PREFIX`) carries
  a dotless `brand` "Sample" badge after its title in every list and in the Pages
  tree, by id alone, so it
  keeps it once edited, as the Studio's `SampleBadge` does. An untitled row
  reads "Untitled {type}" in sentence case, keeping an all-capitals word
  ("Untitled topic", "Untitled post", "Untitled FAQ item") in `platform-muted`.
- In People, the member's linked person carries a `neutral` "You" badge after
  its title, and the row menu adds "This is me" or "This is not me"
  ([posts](./posts.md)).
- Status is Draft, Published or Changed; a post with only a published copy
  whose `publishedAt` is ahead is Scheduled instead, its `scheduled` badge
  reading "Scheduled · {day month}". A Changed post never shows Scheduled.
  The editor's badge reads the same: `loadContentEditorDocument` reads the
  published copy's `publishedAt` with the row and hands it to the form.
- A post whose draft still holds a marked AI suggestion (`aiSuggestedFields`)
  shows a `brand` "To review" badge beside its status (`isToReview` on the
  row).
- A post's Topic is its topic's title (from the draft, else the published
  copy), read by one more `listContentDocumentRows` call over `blog_topic`;
  "None yet" in `platform-muted` when it has none. The extra row values a
  type's list asks for (`publishedAt` from the published copy, `topic._ref`
  from the current copy) are `CONTENT_LIST_VALUES_BY_TYPE`.
- New saves a draft with the type's defaults and a new id, then opens its
  editor in the chosen language. A type with a `language` field starts in the
  chosen language (the default when none is), so a new post is in it, with
  Send to subscribers on. Reusable blocks' New is a menu of FAQ entry, Testimonial and
  Feature. Duplicate saves a draft copy of the current content (the draft if
  there is one) with a new id and every address (slug) field dropped, then
  opens it. A post's copy also drops `publishedAt` and `postTakeaways`
  (`DUPLICATE_CLEARED_FIELDS_BY_TYPE` in `constants/content-type-values.ts`) and keeps its author. A type that exists once or once per language offers neither, and
  the actions refuse it. On an archived site New and Duplicate are hidden
  (`ARCHIVED_REFUSED_ACTIONS`, read by `useCanTakeContentAction`) and the
  actions refuse them. Duplicate also
  refuses (`NOT_FOUND`) an automatic redirect.
- With a language chosen, a per-language type (posts) lists only that
  language's documents, and a shared type lists every document, titled in that
  language, else in the default language's. Search matches the title shown.
- The toolbar's status filter (All, Published, Drafts, Changed, and
  Scheduled for Posts, each with its count) and the search over titles live in the address (`?status=`,
  `?search=`, `?page=`), so a filtered list survives a reload and Back. The
  counts follow the search; the filter then narrows the rows.
- A status change or a search highlights the choice at once and leaves the
  toolbar where and as wide as it was; until the new rows arrive the current
  ones stay, dimmed and marked busy, with one polite "Loading" announcement
  (`DataTableShell`'s loading state, which its toolbar controls share).
- With a language other than the default chosen, on a site with more than one
  language, the filter ends with "Not translated {count}"
  (`?status=UNTRANSLATED`): for a per-language type, the default language's
  documents with no version in the chosen language, each opening its editor
  in it; for a shared type, the documents missing that language. In the
  default language, and on Redirects, the filter is absent and the parameter
  reads as All.
- An empty section says "No {type} yet.", or for posts in a chosen language
  "No posts in {language} yet."; a search with no match names the search
  text, a status filter with no match says "No {type} match this filter.",
  and an empty "Not translated" says "Everything is translated into
  {language}." The header and New stay. Search also matches an untitled row's
  "Untitled {type}" wording.
- Languages are names in the locale's plain list format ("English, Dutch",
  never "English and Dutch"), the same in every list: for a shared document the
  default language and each other offered language, one its translatable
  fields are missing (the `missingLanguages` of `listContentDocumentRows`)
  reading "{language} missing" in `platform-warn`; for a per-language document
  its own language and its translations'. A site with one language shows no
  Languages column. Below `md` the stacked row names the value by its column.
- Updated reads "Today, {time}" for today, else the day and short month
  ("28 Nov"), with the year only for an earlier year, in the viewer's time
  zone once the page has hydrated.
- Redirects lists its own columns instead of Title, Status and Languages:
  From (a link to the editor) and To in the mono face, each ending "/…" when
  the redirect includes sub-pages; Kind (Permanent or Temporary); and Added.
  Added reads "By {name}, {date}" (the last person to save it and the day it
  was created), or, for a redirect the site made when a published page
  moved, an "Automatic" badge and "when the page moved, {date}". An automatic
  row reads "Read-only" where the row menu would be. A section opts into
  reading its type's field values for its rows with `hasListValues` in
  `CONTENT_SECTION_EDITORS`.
- More than 20 rows page. When the
  list's card is narrower than 768px each row is two lines, each value named
  by its column for screen readers: the title (or a redirect's From) with the
  row menu at its right, then status, languages and updated date side by side
  (a reusable block's kind joins them; a post's topic is left out), or a
  redirect's To, kind and added line. A long address wraps.
- The search box is the shared `ListSearch` block, which the tenants list uses
  too, with the placeholder "Search by title" (Redirects has none). It and the
  status filter sit above the list's card, search first, the
  filter beside it when there is room and under it when there is not. A
  filter that scrolls sideways fades at the edge that has more.
- Every list's footer reads "Showing {from}–{to} of {count}" on the left
  when it has rows, and on the right "Trash ({count})", counting deleted
  documents and images, then Previous and Next when there is more than one
  page.
- Below 768px the whole row is its title link (`DataTableShell`'s
  `DATA_TABLE_STACKING.LINKED_ROWS`): a tap anywhere but ⋮ opens the document,
  and ⋮ still opens its menu. The "Trash ({count})" link takes a 44px tap area
  (`TextLink`'s `hasPhoneTapArea`) without changing how it looks.

## Trash

- Delete, in a list row's menu, the page tree's row menu and the editor's
  "More actions" menu, asks to confirm and then moves the document to the
  trash ("Moved to Trash."); from the editor it returns to the list, keeping
  its filters. A permanent type (`isPermanentContentType`: Site details, the
  Home page and other one-per-language pages) offers no Delete, and a
  read-only editor shows no menu. `moveContentDocumentToTrashAction`,
  `duplicateContentDocumentAction` and `createContentDocumentAction` refuse a
  permanent type with `REFUSED` `PERMANENT` (`documentTypeRefusal`,
  `content-document-action-input.ts`), for every role.
- A document still in use is not deleted: see "A document in use" below.
- Moving a published document to the trash revalidates the site as a
  `delete`; restoring one revalidates it as a `create`. A draft touches no
  reader.
- The delete strings shared with the editor (Delete, Deleting…, the
  restorable note, "Moved to Trash." and the failure) are
  `contentEditor.trash`; the trash page's own copy is `contentTrash`.
- `ContentTrashView` lists deleted documents and images in one table, most
  recently deleted first (`loadContentTrash`; each row carries its
  `CONTENT_TRASH_ITEM_KIND`). An image's Item is its filename and its Kind
  `contentTrash.kindImage`, "Image", with its size below
  (`formatByteSize`; "Image, 9 MB" on a phone row). When the trash holds
  images, a line under the header says how much storage they use, "Images in
  Trash use {size} of your storage.", summed over every trashed image, not only
  the shown page. The table shows Item, Kind, Deleted
  ("By {name}", the account's email address when it has no name, over how long
  ago it was deleted, "2 days ago") and Kept
  for, in `platform-warn` at `CONTENT_TRASH_WARNING_DAYS` (3) days or fewer.
  When its card is narrower than 768px a row takes the shared phone row: the
  item, then its kind, "Deleted {time}" (or "Deleted by {name}, {time}", the
  time again relative, a long name wrapping) and "Kept {n} more days" on one
  wrapped line, separated by middle dots, with Restore and Delete forever on
  a line of their own below; when the two buttons wrap they share one width.
  The list pages like the other content lists (`CONTENT_LIST_PAGE_SIZE`, the
  `page` search parameter, "Showing {from}–{to} of {count}" beside the page
  links once there is more than one page), while the header counts every item. Each row offers
  Restore and, for a viewer who can manage, Delete forever, each named with the
  row's title for a screen reader; the card header shows the item count beside
  Empty trash, which carries the `TRASH` icon. Both delete
  actions confirm first and say they cannot be undone.
- `restoreContentTrashItemAction` and `deleteContentTrashItemForeverAction`
  take the item's kind and id; an unknown kind is a not-found refusal.
  Restoring an image puts it back in Media with its alt text and focal point.
  Deleting an image for good, and Empty trash (which empties documents and
  images together), then deletes each returned Blob file with
  `deleteBlobBestEffort`, one Blob delete per image; a failure is logged
  (`content_trash.file_delete_failed`) and the action still succeeds. A
  starter placeholder's shared static path returns no file to delete.
- An editor may move to the trash and restore; deleting for good and emptying
  the trash are refused unless `viewer.canManage`, and the note says "Only
  the owner can delete items for good." An archived site shows no trash
  actions, and the four actions in `server/content/` refuse it.
- The retention is `CONTENT_TRASH_KEPT_DAYS` in `@shinefold/config`, shared
  with the worker's sweep below.

### The content ceiling

- A site holds at most `CONTENT_CEILING` (`@shinefold/config`) pages and
  posts, live or draft, outside the trash, on every plan; the number is never
  shown. New page, New post, Duplicate, "Keep mine as a copy" and "Create
  {language} version" count them (`isAtContentCeiling`,
  `server/content/is-at-content-ceiling.ts`, over the db
  `countPagesAndPosts`) and, at or past the ceiling, refuse with `REFUSED`
  `AT_CEILING` for every role, writing nothing. The toast is
  `contentList.refusal.AT_CEILING`: "This site holds as many pages and posts
  as it can. Delete some to make room, or contact support." Moving a page or
  post to the trash makes room again.
- Only a page or post type is counted; a topic, module, link or any other type
  is never refused. Adding sub-pages and creating a guide are not checked.
- The count and the write are separate statements, so two creates at once can
  pass the ceiling by one: it is a soft ceiling. One count query runs per
  create of a page or post.

### A document in use

Delete and Unpublish are refused, before anything is written, while another
document still links to the one being removed.

- `findDocumentInUse` (`server/content/document-in-use/`) takes the referrers
  from `listContentDocumentUses` — both copies for a delete, the published copy
  only for an unpublish; it already leaves out the trash, the document itself
  and `translation.metadata`. A section (a module, one of the Pages editor's
  `inPlaceTypes`) is never a place itself: it counts only while its own
  reference is strong and a live document that holds sections uses it — a page
  or a post, published for an unpublish — directly or through a page's
  template; the place is that document, at its sections field or its template.
  A section on a trashed document, or on none, does not hold the document. The
  copies are read with `getContentDocuments`, one query per copy for the
  referrers and one for the documents holding their sections, and
  `strongReferencePaths` walks their JSON for the reference; a weak reference
  (`_weak: true`) never counts. Each place carries the
  referrer's id, type, section, preview title, the field's catalogue key and
  its path (`revealedFieldPath`, so a link inside rich text names the
  rich-text field).
- `moveContentDocumentToTrashAction` and `unpublishContentAction` (through
  `runContentRevert`'s `inUseAction`) refuse with `REFUSED` `IN_USE` and the
  places (`documentInUseRefusal`). The check and the write are separate
  statements; a reference added between them leaves a dangling reference,
  which the site treats as a missing document.
- `DocumentInUseDialog` (`content-editor/document-in-use-dialog/`,
  `AlertDialogShell`) opens on `IN_USE` from the row menu's Delete, More
  actions' Delete and Unpublish, instead of a toast: "“{title}” is still
  linked", "Remove these links first, then delete it." (or "…then unpublish
  it."), a bordered list of places, and "Close". A bottom sheet below `md`.
  Each place is a `TextLink` "{where} · {field}": `{where}` is the preview
  title, the type's name for a singleton, or "Untitled {type}"; `{field}` the
  field's catalogue label. The link opens that document's editor with
  `?field=<path>` (`contentFieldHref`); `useRevealTarget` reveals the field
  whenever the parameter appears, the same document included, then drops it
  from the address so a reload does not reveal it again. Following a link
  closes the dialog and leaves focus to the reveal; Close or Escape returns
  focus to the More actions button that opened it. A menu or footer place
  opens Navigation or Footer with the item in view. A place whose document has
  no editor yet (a template) is plain text. Copy is
  `contentEditor.inUse`.

## Pages

`PageTreeView` (`components/features/content-editor/page-tree-view/`) shows the
site's pages in the default language, sorted into three kinds, then a note on
what can't be added or deleted (the `Pages` board):

- **Your site** — Home, Blog, Topics (its topic pages beneath) and Tags (its tag
  pages beneath).
- **Pages you added** — every `page_landing`, nested by its `parent` up to
  `LANDING_PAGE_MAX_DEPTH` levels. A page whose parent chain loops back to it
  shows at the top level.
- **Legal** — Privacy and Legal (their documents beneath) and the cookie
  statement, which reads Locked and "kept up to date for you".

Three cards above the list choose the kind (`PageCategories`, a Base UI tab
list): each shows its title, its count of top-level pages, and either the
pages it holds (Your site, Legal) or what needs attention, "{n} drafts,
{n} changed", or "Nothing waiting". The kind last chosen is kept in the
`platform-page-tree-group` cookie, read on the server so the page opens on it
with no flash; a site with none opens on Pages you added. On a phone the cards
are one row of three tabs with the counts and no description.

A toolbar under the cards holds "Find a page" (by title or address), a status
filter (All, Published, Drafts, Changed, each with its count for the chosen
kind, sub-pages included) and, for Pages you added, a sort: Last edited (the
default) or Title, A to Z in the list's language with numbers in number order.
Sub-pages are always ordered by `orderRank` (unranked last, then by title);
the site reads page order only among pages that share a parent. Finding
searches all three kinds at once, and the status counts then count the found
pages; choosing a status narrows the chosen kind, or the found pages while
finding. Either way the folds go and every match is one row, its parent pages'
titles under its title ("Guides › Billing"); a guide stays one row, Changed
while any page in it has a draft, and opens the guide. An empty result says what found
nothing and offers Clear, as the footer does while finding or filtering.

Pages you added shows 25 top-level pages at a time (a page with sub-pages
counts as one) with Previous and Next, the footer reading "Showing {from}–{to}
of {count}"; a flat result is paged the same way. An opened page shows 25
sub-pages and a "Show more" row that adds 25 more and moves focus to the first
of them; Topics, Tags and the legal documents do the same. Which pages are
opened is kept per person and site in `localStorage`
(`platform.page-tree-open.v1`), so a page stays opened across visits.

Each row links to the page's editor and shows its address, its child count,
its languages, its status and when it was last updated; every row is one line,
its title and address cut short with the full text on hover and to a screen
reader;
its title is led by the page's icon (below);
each value carries its column's name for screen readers. A row with children
has a show/hide toggle, and a row without keeps the toggle's empty slot; from
`md` a row with no grip keeps the grip's slot too, so titles at one depth line
up; a sub-page is indented 32px per level at every
width.

The layout follows the tree's own width, not the window's. Once the tree is
at least 46rem wide, the column headings Page, URL, Languages and Status
sit above the rows, with Updated once it is at least 60rem wide, and each
value sits under its heading; the title column takes the indent, so a deep
title is cut short rather than reach URL.
Narrower, the headings are hidden and a row is two lines: the title, with the
row's actions (Move up, Move down and the menu) at its right, then the address,
child count, languages and status, wrapping, starting at the title's left
edge. When a deep title leaves too little room, the actions drop to their own
line under it rather than overlap it. The row menu offers Duplicate, and on
an added page with no sub-pages, below the depth limit, "Add a sub-page".

With a language other than the default chosen, on a site with more than one
language, the status filter also offers "Not translated {count}"
(`?status=UNTRANSLATED`, the content lists' parameter and copy; the URL's
status seeds the filter). It lists the pages with no version in the chosen
language, a once-per-language page included, as a flat list; an empty result
says "Everything is translated into {language}." In the default language the
option is absent and the parameter reads as All: `resolveTranslationFilter`
(`utils/translation-filter/`) decides this for Pages and the content lists
alike.

Sub-pages reorder within their sibling group with the shared
`SortableRows`: drag the grip, Space or Enter then Up and Down, or the Move up
and Move down buttons (no grip below `md`). A top-level row, a guide included,
has no grip and no Move up or Move down; it becomes a sub-page from its
"Parent page" field in the page editor. A sub-page moves under the sibling
above it with the right arrow while held, or by dragging it 32px to the right
over that sibling ("Moving here"), and out to its grandparent with the left
arrow or a drag to the left; moved out to the top level, it lands at its place
by title. Dragging never moves a page under a different top-level page, and a
top-level row is not a drop target: any other placement is set with the page's
"Parent page" field. The tree updates at once and the change is announced; a refused
save puts it back and shows a toast. A page shown in the default language
because the chosen one has no version of it has no grip, no moves and no "Add
a sub-page", is never a drop target, and is left out of its siblings' saved
order; nothing reorders in a flat result.

- `reorderSectionPagesAction` ranks the sub-pages of one parent through
  `@shinefold/db`'s `reorderSectionPages`, which refuses a list that is not
  exactly the group's pages, and revalidates each changed published page. It
  refuses the top level.
- `movePageAction` checks the move with `canPlaceUnder` (same language, not
  under itself or a descendant, within the depth limit), saves the draft's new
  `parent` at the row's revision, then ranks the page last among its new
  siblings; a page moved to the top level keeps no `orderRank`. A stale
  revision answers "changed elsewhere".
- `createSubPageAction` saves a new `page_landing` in the parent's language
  under it, ranks it last and opens its editor.
- A guide (a landing page with `sectionNavigation` on, `utils/guide/`) is one
  row that never expands: a neutral Guide badge, "{count} pages" (its
  chapters and their pages), Changed while any page in it has a draft. Its
  title and its menu's "Open guide" open the guide, and its menu offers no
  "Add a sub-page".
- Under the list, its card's footer reads the count of what is shown on the
  left and "Trash ({count})" with Previous and Next on the right. New page offers Guide after Page: `createGuideAction` saves a
  landing page draft with `sectionNavigation` on through the same save as
  New page, then opens the guide.
- A new added page — New page, New guide, a page added under another — gets
  a new, empty `template_landing` named "{page title} Template" ("New page
  Template" when untitled), published at once with nothing in it so the
  page can publish (`server/content/kind-template.ts`). If the page itself
  then fails to save, that template goes too: `discardOrphanPageTemplate`
  trashes and deletes it when no page uses it and it has no sections,
  recording `CONTENT_TRASHED` and `CONTENT_DELETED_FOREVER` as the Trash
  does (`record-content-removed.ts`). It takes only the id `withKindTemplate`
  reports through `onPageTemplateCreated` during that save, never a
  reference read from the page, so a client-built page cannot point the
  clean-up at another document. While only this page uses the template and
  its name is still the one it was given (`pageTemplateName`, from the
  title the page opened with), the page editor renames it as an owner
  changes the page's title (`use-follow-page-title.ts`, through the
  template's own in-place draft). Publishing the page renames it too,
  whoever publishes, an editor included: `followPageTitlesOnPublish`
  (`follow-page-titles-on-publish.ts`, run by every page publish) sets the
  template's name from the page's title in its draft and published copy
  while no other page uses it and it still carries the name made from the
  page's previously published title. Once the page has a published copy,
  only the template that copy references is renamed. A page created with a
  title ("Add a sub-page") and retitled before its first publish keeps its
  template's name, unless an owner renames it in place. Neither rename
  records an audit event or revalidates the site, by design: a template's
  name shows only in the platform. The rename never fails the publish; a
  failure logs `content.template_rename_failed`. A new page of
  another kind takes the template most of its kind's published pages use. A
  duplicate keeps the original's template and a translation takes the
  default language's. A post has no template. Deleting a page leaves its
  template in Templates as "Not used yet".
- An archived site shows the tree with no grip, moves, menu or New page.

Every page row carries an icon of its kind (`page-kind-glyph/`, drawings in
`assets/page-glyphs/`, the `PageGlyphs` board), 40 × 20 and drawn in the
module icons' four colours, so it follows light and dark. `utils/page-kind/`
picks it: each page type has a kind in a map type-checked against every
`page_*` type (Home, Blog, Topics, Topic, Tags, Tag, Post, Cookies; Legal and
Privacy each share one icon between the list and its documents), and an added
page is Guide with its sidebar on, Page with pages under it when it has
sub-pages, and Page otherwise, so its icon follows what the page is now. In
Pages it sits in the row's leading column after the show/hide toggle, so the
title and the row's second line stay aligned; in a guide's Sidebar card it
leads each row, the top page, a chapter and a page alike, read from the
row the same way, so a chapter with no pages under it yet shows Page. A reference picker
shows it too (below). The icon is decorative (`aria-hidden`): the title is
always beside it.

### Guides

`/content/pages/guides/<id>` (dashboard and operator, `requireContentEditor`)
opens a guide's top page as `GuideBuilderView`
(`components/features/content-editor/guide-builder-view/`); any other page is
a 404 (`server/content-editor/load-guide.ts`, from the page rows in the top
page's own language).

- The header shows the guide's title, a neutral Guide badge, its status as in
  Pages, and "A guide: a set of pages with a sidebar, such as documentation or
  a handbook." with its address.
- The "Sidebar" card lists the top page, then each chapter (a page directly
  under it) and that chapter's pages, in the site's order, each with its
  status. Choosing a row marks it and keeps it in the address as `?page=`
  (`history.replaceState`, no reload); with none, or one outside the guide,
  the top page is chosen.
- Beside it a card titled with the chosen page holds the page editor's
  preview pane on that page's draft, with "Edit page" opening its editor.
  Below `md` the Sidebar card sits above it.
- The header carries the language switcher, and a kept language shows the
  not-live warning under it. With no `?language=` the screen shows the
  opened guide in its own language; one naming another language shows the
  guide's version in it, found through its translation group, and its sidebar lists
  that language's pages, plus each page with no version in it, in the default
  language, marked "{language} missing" and opening its editor in the chosen
  language instead of the preview; such a page has no grip, moves, menu or add
  row, and is never counted, shown as changed or published with the guide; a guide with no version in that language shows the
  no-version state, whose "Create {language} version" creates the guide's
  version. "Edit page" and the editor's "Open guide" keep `?language=`.
- The Sidebar card starts with "Sidebar title" (`sectionNavigationTitle` on
  the top page, its own per language; empty shows the site's default
  heading). On a site with another language its label names the shown
  language, "Sidebar title · {language}", as Media's alt text does.
- Under the preview, "What readers get" ("Each choice shows in the preview as
  you switch it.") holds three switches: "Previous and next links"
  (`showPreviousNextLinks`) and "List pages under their chapter"
  (`showSubPagesInNavigation`) on the top page, and "Full width for {title}"
  on the chosen page, on when its `showSectionNavigation` is off. The chosen
  page's draft loads with `loadGuidePageAction`.
- Each change saves its page's draft through the editor's autosave
  (`useDraftAutosave` with `saveContentDraftAction`), and the preview refreshes
  after the save. A save someone else beat opens the changed-elsewhere dialog
  with "Load their version" only (`ChangedElsewhereAlert`); for the top page
  it reloads the screen, for the chosen page that page's draft.
- On a page whose language is not the site's default the three switches show
  the default-language page's values, locked, with "Set on the {language}
  page." (`server/content-editor/load-guide-page.ts`). On the default language
  each switch also writes its value to every translation's draft
  (`matchGuideSettingAction`), so `SETTING_MATCHES_DEFAULT_LANGUAGE` holds; a
  failure there shows a toast to switch it again.
- The guide routes are framing routes like the page editor, so a link from a
  screen without that policy loads one as a whole document, and a link from
  another editor moves in place.
- A landing page that is a guide's top page or sits inside one shows a Guide
  card first in its editor: "This page is the top of {title}." or "This page
  is part of {title}.", with "Open guide".
- A guide never sits inside another, because the site takes the outermost one,
  and a page's guide is that outermost one. A page inside a guide has no
  section-navigation switch (`loadPageEditor` names it in the form's
  `hiddenFieldNames`). Guide is offered only as a new top-level page, and
  `saveContentDraftAction` refuses with `NESTED_GUIDE` a draft that turns the
  switch on under a guide or moves a guide under one (`makesNestedGuide`).
  In Pages, `canPlaceUnder` refuses moving a guide, or a page holding one,
  under a guide, so the tree offers no such move and `movePageAction`
  refuses it.
- The Sidebar card is also where a guide is built, with "Type to add, drag to
  reorder or move between chapters." under its title. "Add a page to {title}"
  under each chapter and "Add a chapter" at the end open an input in place;
  Enter adds the typed title as a landing page draft under that parent, its
  address made from the title (`toSlug`), its kind's template and an
  `orderRank` after its siblings, and keeps the input open; Escape closes it.
  Pasting several lines adds one draft per non-empty line, in order, up to
  `SUB_PAGE_BATCH_MAX` (50); more adds none and says "You can add up to 50
  pages at once." Both go through `createSubPageAction` with the titles; a
  list pasted while an add is saving lands in the input as typed text.
- Pages reorder within a chapter, and chapters within the guide, on the
  foundation's sortable list as in Pages (drag, keyboard, and "Move {title}
  up/down" below `md`), with the shared `usePageForestEdit`
  (`utils/use-page-forest-edit/`). A reorder goes live at once; a page moved
  to another chapter (Left takes it out to the chapters, Right puts a row
  under the one above) is saved by `movePageAction` and changes its address
  on Publish. A page is never placed under a page, and a chapter never leaves
  the guide. A page row (not a chapter or the top page) also has an "Actions
  for {title}" menu, on phones too, whose "Move to chapter…" lists the
  guide's other chapters; choosing one moves the page there, last, in one
  step through the same `movePageAction`, and keeps focus on that page's
  menu. With no other chapter the item is disabled with "Add another chapter
  to move pages between them." An archived site shows no grip, moves, menu
  or add rows. Both actions
  check the move against the pages in the language of the page they act on
  (`loadAddedPageForest`), so a guide shown in another language builds and
  moves the same way.
- The header's actions end with "Publish {count} changes", a primary `LG`
  button counting the guide's pages in the shown language that have a draft:
  Draft or Changed in the Sidebar card, or saved or edited on this screen
  (the top page and the chosen page alike, through `GuidePublishProvider`,
  which `useGuidePageDraft` tells of each edit and save). At none it is
  `isAriaDisabled` and described by `PublishReason`, "Nothing to publish",
  before the language switcher. An archived site shows no button.
- Pressing it flushes every open page draft's save, then calls
  `publishGuideAction` (`server/content/publish-guide-action.ts`,
  `requireContentEditor`, refusing an archived site with `ARCHIVED`) with the
  revision of each counted page as the editor last saw or saved it. Of the
  guide's changed pages (`changedGuidePages`, sidebar order) it takes those
  sent; with none it refuses `NOTHING_TO_PUBLISH`. It gathers each page's
  publish set with no sections (`gatherPublishSets` over
  `load-guide-publish-sets.ts`): a page's hero and sections are its
  template's, which the page editor's Publish or the template editor
  publishes, so no page is held back for a section. It refuses `OWNER_ONLY` unless the
  viewer may publish every document in them (`isPublishSetPermitted`), and
  refuses `CHANGED_ELSEWHERE`, writing nothing, when a page moved past the
  revision sent. Each set is then checked (`holdGuideSets`): one failing the
  page publish's checks (`checkDocumentSet`: validation, the plan gate and
  lookup rules) is held back. A check that cannot run answers the
  check-failure server error and publishes nothing. The rest are published
  together in one statement (`publishListedDocuments`), and the site is told
  once per published document. The refusal log and failure catch are the page
  publish's (`publish-set/publish-set-shell.ts`).
- Success shows `toast.success` "{count} pages published." (none when every
  page was held back) and refreshes the screen. Each held-back page stays a
  draft and is listed under the header in a warning `Alert`, "{count} pages
  were not published", as a link to its editor, keeping `?language=`:
  "{title}: fix {count} things" for problems. The list lives in
  `GuidePublishProvider`, outside the view's key, so it survives the refresh,
  and clears on the next publish. A publish also reloads the chosen page, so
  its next save starts from the published revision.
  A refusal of `NOTHING_TO_PUBLISH` shows `toast.info` "Nothing to publish";
  anything else "Couldn't publish. Try again."
- Not built yet: the "no version yet" state for a language the guide has no
  version in.

## Modules

`ContentListView` renders the Modules list through `ModuleListTable`
(`content-list-view/components/module-list-table/`), on the shared toolbar,
row and trash footer, and lists every module document of the 24 module types (`CONTENT_SECTION.MODULES`,
whose types are `MODULE_PACK_BY_TYPE`'s), headed "Modules" and described
"Write a section once, translate it once, and add it to any page."

- "New module" opens the module picker on its new-module tiles alone, titled
  "New module" with no Library tab (`ModulePicker` without `excludedIds`, its
  `scope` holding no page title). The module is created by
  `createModuleAction`, titled by its type name alone, and its editor opens.
  A viewer who may create no module type sees no button.
- The toolbar holds the list search and a usage filter, "All", "On several
  pages", "On one page" and "Not used", each with its count over the searched
  rows; the filter is the URL's `usage` (`parseModuleListQuery`,
  `moduleListHref`). With a language other than the default chosen on a
  multilingual site, the strip ends with "Not translated {count}", the
  modules missing values in that language, written as `?status=UNTRANSLATED`
  like the other lists (`resolveTranslationFilter` and `filteredRows` in
  `utils/translation-filter/` serve both). `ContentListToolbar` takes either list's filter — its
  query parameter, options and value — and `listHref` writes both addresses.
  The list is not paged.
- Rows sit under a heading row per kind — Heroes, Explainers, Proof,
  Conversion, Posts — in that order (`groupModuleTypesByKind`,
  `DataTableShell.GroupRow`), stacked on every width. Columns: Name (the
  type's glyph and the title, linked to the editor), Status, Type (the type's
  name, with the Starter or Growth badge when the plan leaves it out,
  `ModulePlanBadge`), Used on, Languages (a multilingual site only) and the
  row menu (Duplicate, Delete). The row is `ContentListRow`, given the glyph
  and the Type and Used on cells (`ModuleRowCells`); a module row has no
  Updated cell.
- Used on reads each module's places from `listContentDocumentUses` over the
  draft-else-published copies (`loadModuleList`, `module-uses.ts`): a page and
  its translations count once, by the shown language's title, and a page
  built on a template counts as a page. A module on a template shows
  "Template: {title}"; otherwise "{count} pages" over up to three page titles,
  or "Not used". The usage filter counts pages and templates alike: "On one
  page" is a module on one page or one template, and two templates make
  "On several pages".
- The module editor (`ModuleEditorPage`, `CONTENT_EDITOR_VIEW.MODULE`) shows
  the form, then a "Used on" card linking each page to its editor (a template
  is named, unlinked, until templates have an editor) or "Not used on any
  page yet.". From `lg` the preview pane frames the module on one of its
  pages, chosen in a "Preview on" select, with the module outlined; with no
  page it shows "Not used on any page yet.". The preview's new-tab button and
  the phone bar's Open preview open the first page's draft preview.

## The editor

- A document opens in the view its section names in `CONTENT_SECTION_EDITORS`
  (`apps/platform/src/constants/content-section-editors.ts`), which also lists each
  section's document types. Posts open the post editor, `PostEditorView`
  (below); Pages opens `PageEditorView` (`page-editor-view/`); every other
  section opens the standard view, `ContentEditorView`, and a later section
  adds its own view by naming it there. For a page, `ContentEditorPage`
  renders `PageEditorPage`, which renders `ContentEditorView` and passes
  `PageEditorView` in as its children; for a post it loads the post's summary
  and newsletter setup alongside the document and renders `PostEditorPage`,
  which loads the template sections and section use counts and renders
  `PostEditorView` (the post setup as its `post` prop, the sections as
  `sections`). Both bind the section actions (in-place load and save, the
  module picker, publish with sections) for their section with
  `bindModuleSectionActions`, and Pages and Posts both list `MODULE_TYPES`
  as `inPlaceTypes`, the types a section opened in place may be.
- The page loads the draft copy where there is one, else the published one. A
  document of another tenant, another section or in the trash is a 404, and so
  is a document path under Site details or Trash.
- A back link above the header, "← {list}", returns to the list the document
  was opened from — the same address as the list's crumb. A list row's link
  carries the list's `?status=`, `?search=` and `?page=`, and the editor route
  rebuilds the list's address from them, so going back lands on the same page
  and filter; an editor opened from a bare address goes back to the list's
  first page. Pages returns to the tree, and Site details to More. Both go
  through the shared leave guard, so a draft that cannot save asks before
  leaving.
- The header and the breadcrumb show the document's preview title in the
  chosen language, else the default language's, as readers see it ("Untitled
  {type}" when neither has one), and its status: Draft (only a draft copy), Published (only a published
  copy) or Changed (both). Its actions row holds, left to right, the save
  status or "Nothing to publish", the language switcher, Preview (an editor
  with a preview pane, from `lg`) or Open preview (the post editor), More
  actions (Unpublishing and discarding, Trash), then Publish, on one row whose
  labels never wrap. Below `md` the language switcher spans the content width
  with More actions under it, and Open preview, Publish and the reason move
  into a sticky bar at the foot of the screen.
- An archived site shows `ArchivedTenantNotice` and every field read-only.
- An automatic redirect opens the same way under an info notice, "Made when a
  published page moved, so old links keep working. It can't be edited.", and
  never saves a draft. Its More actions keeps Delete (not on an archived
  site), so an owner can remove a redirect no longer wanted, and offers no
  Unpublish or Discard.
- A language field's options read as language names.

### The post editor

A post opens writing-first (`post-editor-view/`): the same form state, autosave
and Publish as the standard view, laid out in two columns.

- The header reads "Edit post" with the status badge and the Sample badge of a
  starter post, then the save status, the language switcher, "Open preview" (a
  secondary link opening the platform's draft preview page for the post in a
  new tab; in the phone publish bar below `md`), More actions and Publish.
  The topbar crumb still reads the post's title.
- The page header's muted description line holds the post's full web
  address in mono and "{n} min read" from
  `toReadingTimeMinutes(countBlockWords(content))`.
- The writing column is one card: a labelled "Title" input in 20px semibold
  bound to `headingBlock.heading`, which also keeps the internal `title`
  equal to it on every change; a labelled auto-growing "Introduction"
  (`headingBlock.supportingText`, placeholder "Add an introduction", at
  least two lines tall, its text muted); and the
  body through `ContentField`, whose "Text" label and hint are for screen
  readers only. Title and Introduction are outlined in `platform-line` at
  rest, the field border on hover and the focus ring on focus.
- Under it `sections-card/` holds `ModuleSectionsCard` titled with the
  `modules` field's label, "Sections after this post", with "{count}
  sections" and the post's own `modules` in the module sections field: its
  rows open in place, "Add section" opens the module picker with only the
  modules a post accepts, and a second related-posts section is a problem on
  that row. A post has no template. On a phone the card sits on the Post tab
  under the body.
- From `lg`, on a viewport at least 42rem tall, the editor fills the viewport
  under the topbar and the page does not scroll: the columns carry
  `data-viewport-pinned`, and the shell's `viewport-pinned` variant
  (`platform-theme.css`) pins `main` to the viewport whenever it holds one.
  The header and the actions stay put, and the writing column scrolls on its
  own. The body starts at its minimum height (`min-h-60`, about eight lines)
  and grows with its text, so "Sections after this post" sits directly
  under a short post; inside the pinned column the body's
  toolbar sticks flush to the column's top edge, offset by the column's ring
  clearance (`--platform-scroll-column-inset`), so no text shows above it (the
  `in-viewport-pinned` variant).
  Shorter than 42rem the page scrolls as a whole instead.
- From `lg` a side panel of cards sits beside it, a keyboard-focusable
  region named "Details" that scrolls on its own, each placing fields with
  `ContentDocumentCard`: Publishing (publish date, address, featured; its
  scheduling hints are under [Scheduling a post](#scheduling-a-post)),
  Organise (author, topic, tags, cover image), the Summary card, the
  Newsletter card (the `sendToSubscribers` switch, the post's send status and
  Send emails; `docs/features/newsletter.md`), then SEO and social sharing
  (`seo`) and Layout (`contentAlignment`), both folded until their header is
  pressed. `template` is not shown yet.
- The Summary card (`summary-card/`) reads the post's summary with the page
  and after every publish, reload and summary save
  (`read-post-summary-action.ts`: the draft's summary, its word count, the
  post as unpublished, scheduled or live from its published copy, and
  the shared count "{left} of {total} AI assists left this month"
  (`ai-assists-left/`) from `countAiAssistsThisMonth` and
  `aiAssistsPerMonth`). It says a
  summary comes with the first publish, or at go-live for a post dated
  ahead; after the first publish of a live post with none it shows "Writing
  a summary…" and re-reads every 10 seconds, six times, then falls to "No
  summary yet."; a draft summary whose `generatedAt` differs from the
  published copy's shows the pill "Not published" and the line "Readers don't
  see this summary yet. Publish the post to show it." with Review, any other is "{n} words" with
  Edit, and every state without one offers "Write it yourself". A summary
  arriving is announced in the form's polite live region. On an archived site
  it shows the word count and no buttons.
- With the site's AI assistance mode Off (`isAiOff` on the read, from
  `getAiAssistanceMode`), the card mentions no AI: no Review, Write again,
  Write one or the AI assists count, no "written for you"
  note and no "Writing a summary…" after a first publish. A summary already
  in the draft stays as text with Edit and its word count; a post without one
  says "No summary yet." and offers "Write it yourself".
  `write-post-summary-again-action.ts` refuses it as `AI_OFF` before
  anything is sent.
- Review, Edit and Write it yourself open `summary-dialog/` on the shared
  `Dialog` (a bottom sheet below `md`): the stored summary, read again as it
  opens, in `RichTextField` with the summary's shape (paragraphs, both lists,
  bold, italic), "{count} of 100 words" as the dialog's description, Cancel
  and "Save summary". Empty, or breaking a rule `postTakeawaysType` declares
  (`POST_SUMMARY_MAX_WORDS` words, `POST_SUMMARY_MAX_BLOCKS` blocks), Save is
  refused and the rule's message shows under the field. The dialog and
  `save-post-summary-action.ts` both check through `findPostSummaryProblem`,
  which runs `validateContentValue`; the action also refuses an archived site
  and writes the summary into the draft at the editor's revision, as the
  editor (`write-post-summary-draft.ts`), keeping `generatedAt` and `model`,
  so an edited generated summary stays Not published until the post is published.
  The save runs in place of an autosave and the editor adopts the revision it
  returns, so the next save or Publish raises no conflict; a later revision
  saved by someone else refuses it as `CHANGED_ELSEWHERE`, which closes the
  dialog and opens the "changed elsewhere" dialog.
  A save says "Summary saved." and turns a Published post Changed, and so does
  a generated summary arriving, so Publish can approve it.
- The card also asks for a new summary (`write-summary-control/`): "Write
  again" where there is one, "Write one" on a live post with none, with the
  hint "Written from the published post."; nothing on a post without one
  that is not live, while a summary is being written, or on an archived site.
  Write again first asks in `ConfirmDialog` "Write the summary again?" ("This
  replaces the current summary, including your edits, and uses 1 of the
  {left} left this month."); Write one does not ask. Either reads "Writing…"
  while it waits, then says "New summary written.", turns the post Changed
  and re-reads the card, which shows Not published with one fewer left; a failure
  says "Couldn't write a summary. Try again." and leaves the summary as it
  was. The button is locked (`isAriaDisabled`) with "Available once the post
  is live." on an unpublished or scheduled post, and with "You've used this
  month's {total} summaries. More on {date}." (`utcNextMonthStart`) once the
  allowance is used. `write-post-summary-again-action.ts` refuses an archived
  site (`ARCHIVED`), AI assistance Off (`AI_OFF`), a post that is not live
  (`NOT_LIVE`) or a used allowance (`ALLOWANCE_USED`) from `loadPostSummary`, then `POST`s `{ tenantId,
postId }` to the web app's `/api/generate-skim/regenerate`
  (./skim-pipeline.md) through `postToWebApp`, waiting up to 90 seconds: 200
  is `SUCCESS`; a 403 is `ALLOWANCE_USED` only when a fresh count shows the
  allowance used, otherwise (an inactive site) it is logged like anything
  else, a lost request or an unconfigured web app, as
  `content_editor.post_summary_write_failed` (or `_skipped`), and is a
  `SERVER_ERROR`. A refusal says its reason in the toast (the allowance line
  or "Available once the post is live."); only a failure says "Couldn't write
  a summary. Try again." The confirm text says "the last one" when one is
  left.
- AI suggestions (`post-ai-assist-provider/`) reach Introduction, Meta
  title, Meta description, Social title and Social description
  (`AI_TEXT_FIELDS`), and Topic and Tags (`AI_TERM_FIELDS`), each located
  by `AI_SUGGEST_FIELD_PATH`. The provider hands
  each field its header action, mark, notes and control state through
  `ContentFieldAssistContext`, which the string, text, reference and
  array-of-references field kinds and `HeadingTextField` read through
  `useContentFieldAssist(path)`; the buttons and notes read
  `usePostAiAssist()`. The tint is the `tint` of `TextInput`, `Textarea`
  and `ReferenceCombobox`, the busy look `Button`'s `isPending` with
  `hasPendingSpark`. Suggest shows only while the field is empty or
  still marked ("Suggest again"); a typed field has none. Writing keeps the
  button's place ("Writing…", its 104px floor from `md`; the field's own
  status names it to screen readers), makes the field read-only and leaves
  the rest of the form usable. A suggestion fills the field as a draft change,
  tints it, puts "Suggested" in its label and offers Keep and Clear; Keep or
  any edit drops the mark, Clear empties the field; both move focus to the
  field. The mark is the hidden
  `aiSuggestedFields` list, saved with the draft. A failed try says "We
  couldn't write a suggestion just now…" under the field until the next try
  or the first typed character. With no assists left the button is locked and
  the field says when more arrive, with "See plans" (`plansPageUrl`); the
  field itself is never locked. Below `md` the buttons sit in a row under the
  field ("Suggest", or "Again" beside Keep and Clear). The SEO card footer
  offers "Suggest the {n} empty fields" (one request, capped at the assists
  left; hidden below `md`) beside the shared count, and its header counts the
  fields "to review". With the mode Off, or on an archived site, nothing AI
  renders. Each press first flushes the draft (`draftSave.saveNow()`), since
  the web app writes from the stored draft, then calls
  `suggest-post-fields-action.ts`: it refuses a malformed request
  (`NOT_FOUND`), an archived site, AI Off or fewer assists left than fields
  (a topic asked with tags counts as one, `countAssistsFor`), then `POST`s `{ tenantId, postId, language, fields, imageKey }` to the web app's
  `/api/generate-skim/suggest` through `callPostWebRoute`
  (`server/web-request/`, 90 seconds, shared with Write again). A 403
  re-checks the refusal; anything else is logged as `ai_suggest.failed` (or
  `_skipped`) and fails every field asked for. A
  field the answer leaves unfilled fails alone. The count re-reads after
  every answer.
- The Organise card's Tags field carries the card's one Suggest ("Suggest
  tags"); a press asks for the tags and, while the topic is empty or still
  suggested, the topic too, in the same request (`AI_TERM_FIELDS`, located by
  `AI_SUGGEST_FIELD_PATH`). Both come only from the site's existing topics
  and tags: the web app picks from its published ones, and the action keeps
  only ids `listContentRows` still finds, returning them as `terms` so the
  editor can name them (`resolve-suggested-terms.ts`). A suggested topic
  fills the topic picker as a draft change, tinted and marked like a text
  field, with Keep and Clear; choosing another topic drops the mark.
  Suggested tags never enter the field: they show after "Suggested:" as
  dashed chips (`ai-suggested-tags/`), and pressing one adds that tag and
  moves focus to the next chip, or to the Tags entry after the last or once
  the post holds the most tags it can (`POST_TAGS_MAX`), when the chips hide. When
  none fits the field says "No existing tag fits this post." With the mode
  Off the card is as it was.
- An article image block (`inserts/image/components/image-alt-caption/`)
  shows "Alt text: none yet" with Write and Suggest when it has no alt text,
  and its alt text with Edit once it has; Write and Edit open the block's
  form on the alt field. Suggest asks for that image alone
  (`AI_ASSIST_FIELD.IMAGE_ALT` with the block's `_key` as `imageKey`, one
  assist, `useAiImageAlts`); the web app describes it from the image and the
  text around it. A suggestion fills the block's alt text with the hidden
  `isAltSuggested` flag on the block, shown as "Suggested" with Keep, which
  drops the flag; typing in the alt field drops it too (the insert's
  `toFieldUpdate`). An image the web app finds decorative stays empty and
  says so, and uses no assist. An image with alt text offers no Suggest.
  With the mode Off, on a read-only post, or outside a post, the block shows
  its alt text as before. Alt text saved in Media reaches a post when the
  image is placed (`chooseImageValue`); Media's own Suggest is not built.
- With the mode Automatic (`isAiAutomatic` on the summary read), Publish (or
  Schedule) first opens `ai-publish-dialog/` when an Introduction, Meta
  title, Meta description, Social title, Social description or Topic AI can
  fill is empty (`AI_PUBLISH_FILL_FIELDS`, offered and empty) and assists are
  left: "Publish “{title}”?", the empty fields with their card, a ticked
  "Fill these {n} fields with AI" box and "Uses {n} of your {left} AI
  assists." Tags are never filled, since a suggested tag is added only when
  pressed. The editor reaches it through `PublishPromptContext`
  (`publish-action/`), which any editor can provide; without one Publish
  publishes at once. Confirming with the box ticked asks for the fields in
  one request (capped at the assists left), writes them in as marked
  suggestions and only then publishes, so they go live with the post, a
  scheduled one included; the publish runs after the filled values render,
  so it sends them. Unticking publishes with the fields empty and asks
  nothing. A field already being suggested is left out of the list. A
  failed or partial fill still publishes. With nothing empty,
  no assists left, or the mode On request or Off, Publish opens no dialog.
- After a publish that filled fields, `ai-review-notice/` sits under the
  header: "{n} fields were filled when this published. They are live. Check
  them when you have a moment.", then which fields were not filled, if any.
  Review opens the first marked field and moves to the next after Keep or
  Clear; an edit drops the mark but leaves focus where the person is typing,
  so focus never jumps mid-word, and Review again continues. Keep all drops
  every mark on the post, earlier on-request suggestions included, so the
  Posts list loses "To review", and moves focus to the first field it kept.
  A visually hidden status, mounted with the editor, announces the fill,
  the fields not filled, and "All filled fields are reviewed." once none is
  left to review. The notice lives for the visit (`useAiPublishReport`,
  shown once `publishCount` passes the count at the fill); marks left
  unreviewed stay in the draft, so the Posts list keeps "To review".
- Below `lg` the columns become "Post" and "Details" tabs in `ViewTabs`,
  sticky under the topbar, with the publish bar at the foot of both. Choosing
  a publish problem switches to the tab that holds its field, unfolds its
  card and focuses it (`POST_SIDE_PANEL_FIELDS`). A missing required object
  (a post's SEO and social sharing) is reported as its required child fields
  ("Meta title"), through `utils/required-child-problems/`, so the check names
  the field and the field stays marked invalid until it is filled. From `lg` the same choice
  scrolls the Details column to the field and focuses it; the page itself
  stays where it is.
- `ViewTabs` takes its pair of views from `useViewTabs({ views })`; Look and
  Email keep the default Edit and Preview.

### The page editor

- `PageEditorView` keeps the standard header and, for a page type with a
  `template`, arranges three cards in one order on every such type, Home and
  the other once-only pages as a landing page: "Page", "Hero and sections",
  "SEO and social sharing"; a page in a guide adds `GuideCard` straight
  after "Page". A page has no sections of its own: its hero and sections are
  its template's. A page stored with `modules` of its own still opens, saves
  and publishes, with no card for them. A type with no `template` keeps the
  standard form. Below `lg` "Page" is first on
  the Edit tab.
- "Page" is open and never folds, so the fields that block publishing are in
  view on a new page. It holds every field the other cards do not, in the
  type's order — title, parent, address, heading, supporting text, heading
  alignment, as the type has them. Title's hint reads "The name of this page
  in your Pages list. Readers never see it." When the page's template has a
  hero (the chosen template's `hasHero`), Heading
  adds "This page's template has a hero, so readers see that instead of this
  heading.", since the site shows the page heading only on a template with
  no hero. The lines reach the fields through `ContentDocumentCard`'s and
  `ContentField`'s `notes`, keyed by field name and passed down into a group.
- "Page" ends with the Template field (`page-template-field/`) on every type
  with a `template`: a select showing the chosen template's name and "Used by
  {count} pages" ("Not used yet" at none), its list holding every template
  made for this kind of page and none other, with no empty choice. Its hint
  reads "Its hero and sections are what this page shows." with "Edit this
  template" opening the chosen template's editor. An owner's list ends with
  "New template", which opens the Templates list's New template dialog with
  the kind already set; an editor can choose but not make one. Choosing is a
  draft change like any other and goes live on Publish. The server loads the
  kind's templates with their use counts, the count of other pages using
  each (leaving out this page and its translations), whether each has a hero
  and its section ids, in one read of the templates (`load-page-templates.ts`),
  so "Hero and sections", the hero note under Heading and the preview follow
  the choice at once. It reads which pages show the sections of the chosen
  template only; choosing another fetches its sections' pages then
  (`loadTemplateModulePagesAction`, `use-template-module-pages.ts`). A new added page starts
  on a template of its own (see [Pages](#pages)).
- "Hero and sections" (`hero-and-sections-card/`) edits the page's template
  without leaving the page. Under its title a line names the template and
  who shares it: "From {template}. Only this page uses it." or "From
  {template}. {count} other pages use it, and they change too."; "Edit
  template" in its header opens the template in the Templates section. Its
  body is the template loaded in place (`InPlaceDocument` with its own form:
  the template editor's `TemplateHeroField` and the template's `modules`
  field), so every change saves to the template's draft, never the page's,
  through the Pages section's `inPlaceTypes` (the template kinds and every
  module type). The hero row chooses, edits and removes the hero, offering
  only the heroes the template's kind allows; the sections reorder, add and
  remove as in the template editor. For an editor, who can only view
  templates, the body is read-only under the owner-only notice, and a
  `?module=` link opens no panel. Each row shows the module's icon
  (`ModuleTypeGlyph`, decorative), its title and its type name, or "Used on
  {count} pages" in `brand` when more than one page or post shows it,
  through templates too, counting a page in several languages once
  (`load-template-module-pages.ts`). A section with a problem — one outside
  the plan (`MODULES_ENTITLED`) or over its once-per-page limit — shows the
  rule's message in `platform-warn`. A row with a draft shows Draft or
  Changed beside its title, from the module's stored status until its
  section saves.
- An editor, who cannot change templates, sees the same rows read-only with
  the Templates note "Only the site owner can change templates."
- "+ Add section" under the rows opens "Add a section"
  (`module-picker/`, the shared `Dialog` wide; a bottom sheet with tiles two
  per row below `md`), with Close and two tabs. "New module" groups the
  field's accepted types as `ModuleTypeGlyph` tiles under Heroes,
  Explainers, Proof, Conversion and Posts, leaving out an empty kind. A type
  outside the plan (`moduleTypeLock`, the same rule the form's named-field
  lock reads) is greyed with the Growth badge (Starter for a Starter-pack
  type), described "On the Growth plan", and the panel's foot carries one
  "See what Growth adds" upgrade link; a type whose feature is off reads
  "Turn on {feature} in Features", linked to the Features page. A type
  the field allows once per page (`CONTENT_RULE.MODULE_ONCE_PER_PAGE`) that
  is already on the page reads "Already on this page." in both tabs. A
  locked tile or row is announced disabled, stays reachable by Tab and the
  arrow keys, and can never be chosen. "From the library ·
  {count}" (`listLibraryModulesAction`) lists the tenant's modules of an
  unlocked type, not in the trash and not already on the page, each with its glyph, title,
  type, languages and "Used on {count} pages" or "Not used", with a search
  ("No module matches "{search}"." / "No modules to add yet."). The footer's
  Add button reads "Add {type}" or "Add {title}" and is disabled until a
  choice; a failed request shows "The section couldn't be added." or the
  library's Try again. A new module goes through `createModuleAction`
  (`requireContentEditor`, refusing a locked type, a non-module type and an
  archived site), which saves a draft with the type's defaults titled
  "{type} for {page title}"; a library module is added as a reference only,
  never copied. Either way the reference is appended to the template's
  draft, which autosaves, and the new section opens.
- Edit on a row of "Hero and sections" opens that module as a panel in place
  of the page's cards (`module-panel/`, rendered into a slot above the
  cards, which stay mounted and hidden), with the preview still beside it;
  below `lg` the panel is the Edit tab's whole screen. It holds "Hero and
  sections" as the way back, the module's title, type and status, "Used on
  {count} pages" and "{pages} show this section. A change here changes all
  of them." when other pages share it, the module's form, "Remove from this
  template" and Done. One module is open at a time; its key is in the
  address (`?module=`, `CONTENT_EDITOR_SEARCH_PARAM.MODULE`), so a reload
  opens it again, and a publish problem's link reveals it at the field.
  The cards hide only while a module's panel is showing, so a key naming
  no section of the template, or a template that cannot load, leaves the
  cards in view; a key naming no section is cleared. Back and Done return to the cards with focus on the row's Edit, and
  "Remove from this template" saves anything pending first. The post editor
  and the template editor keep opening a section inline: a
  `ModuleSectionPanelContext` is what switches `ModuleSectionsField` to the
  panel.
- A module's form, inline or in the panel, asks `loadContentDocumentAction`
  (`server/content/`) for the module — its draft if there is one, else the
  published copy — with its revision and the documents it points to,
  through `reloadContentDocument`, which the changed-elsewhere load shares.
  It is the standard `ContentDocumentForm` inside an `EditorDocumentProvider`
  of its own (`fields/in-place-document/`, which any list of references can
  render given an `InPlaceDocumentsContext`; its `InPlaceForm` keeps the
  host form's read-only notice, or else shows the owner-only notice and
  turns read-only when the viewer can only view the loaded document's
  type), so it autosaves against the
  module's own id and revision through `saveContentDraftAction`, which
  accepts a section's `inPlaceTypes` (`CONTENT_SECTION_EDITORS`). The action
  refuses, as not found, a save whose `_type` is not the stored document's,
  so a module can never be written over a page, link or person. "Opening…"
  shows while it loads, and "Couldn't open it." with Try again if that
  fails. A module is shared, so an edit shows on every page that uses it,
  in the preview at once and on the site after it is published.
- "SEO and social sharing" starts folded and holds `seo`, labelled Meta
  title, Meta description and Social sharing (Open Graph). A landing page's
  five section settings are in no card — the Guide builder edits them.
- A landing page's address field shows its parents' addresses before its
  own, from the page rows in the document's own language
  (`utils/landing-page-addresses/`).
- Beside the form from `lg`, sticky as the form scrolls, sits the preview
  (`content-preview-pane/`): the real site reading the draft, framed. Below
  `lg`, `ViewTabs` "Edit" and "Preview" show one at a time; the shared
  `ViewSplit` (`components/shared/view-split/`), which the email settings
  use too, lays out both through `content-editor/editor-view-split/`.
- An editor with a preview is not held to the shell's 1180px column: its
  `ViewSplit` carries `data-shell-wide-content`, and the shell's content
  column and notice slot drop their cap while it is on screen. From `lg` the
  edit column is 550px wide and the preview takes the rest of the screen;
  until both halves reach 550px they split evenly, as they always have. The
  header and notices above span both columns. Lists, the post editor and
  every screen without a preview keep the 1180px column.
- The header's Preview button (`preview-toggle-button/`, `aria-pressed`)
  shows and hides the preview column from `lg`. It starts shown; the choice
  is kept in the `platform-content-preview-hidden` cookie, which the content
  layouts read into `EditorPreviewMemoryProvider`, so it holds across
  editors and visits. Hidden, the preview pane is not rendered at all, so no
  frame loads, and the editor narrows to `max-w-3xl` (plus the pages panel
  when a guide page's panel is open). Below `lg` the button
  is gone and the Preview tab still shows the preview.
- The pane, titled
  "Preview · draft", takes the id of the page to show, so another editor can
  pass one. It asks `resolveContentPreviewAction`
  (`server/content/`, `requireContentEditor`) for a freshly signed frame
  address through `resolveDraftPreview`; a refusal shows the draft-preview
  refusal (`components/shared/draft-preview-refusal/`, shared with the
  preview page) in place of the frame. The desktop frame draws the site at
  the column's width, up to its full 1280px and centred past it, and no
  taller than the window leaves under the pane's sticky top, so once the
  page scrolls a short wide window never cuts the pane off (`use-content-frame-fit.ts`, on the shared
  `utils/use-stage-available-height/`); the phone frame keeps its
  page-height size. Its toolbar offers Desktop and Phone,
  and Light and Dark, or only the mode the site's Look fixes
  (`LOCKED_PREVIEW_MODE`, from the site config `load-page-editor.ts` reads).
  The note under it reads "The real site, reading your draft. Readers see it
  after you publish." A page in another live language previews at its own
  language's address; one in a language that is off shows the refusal.
- The pane talks to the frame with `postMessage` through
  `use-preview-frame-messages.ts`, posting only to the site's origin and
  accepting only the frame's loaded message from it, in the preview frame
  vocabulary of `@shinefold/config`. After a save succeeds, at most once
  every 2 seconds (`PREVIEW_REFRESH_INTERVAL_MS`), it asks for a fresh
  address and posts refresh, so the frame moves to the latest draft without
  jumping to the top and outlives the five-minute token. On loaded it posts
  the colour mode and the focus. A focused module is outlined in
  `platform-highlight`, read from the platform's theme; no focus posts an
  empty one. The pane takes a `focusedModuleId`: opening a section sets it,
  so the frame outlines that section and scrolls it into view, and closing
  it clears it. The page's preview reads the template's draft, so a change
  in "Hero and sections" shows at once.
- In an editor with a preview, an icon button in the preview's header, "Open
  the preview in a new tab", opens the preview page of the page the frame
  shows (`PreviewBasePathContext`, the drafts' base path the route passes as
  `previewBasePath`, set by `ContentEditorView` with `hasPreviewPane`); below
  `md` the phone publish bar's "Open preview" does the same, where it and
  Publish are equal halves. That button, `content-editor/open-preview-button/`,
  is also the post editor's header link.
- The page, guide, module and template editor routes, dashboard and operator, are in
  `DRAFT_PREVIEW_ROUTE_SOURCES`, so `next.config.ts` gives them the policy
  that frames any secure site; every other content route keeps the
  site-wide one. That policy comes from a response header, so it applies only
  to a full page load, and a client-side navigation keeps the policy of the
  page it starts on. The app's `Link` (`GuardedLink`) and every navigation
  the unsaved-changes guard or a new or duplicated page makes go through
  `navigateTo`, after the guard has saved: `needsNewDocument(from, to)` loads
  the whole document (`loadDocument`) only when the target frames the site
  and the current page does not, as from the Pages, Modules or Templates
  list, so a new module's editor opens with a full page load.
  Between two editors it is a `router.push` inside the unsaved-changes
  provider's transition: the sidebar, header and preview stay on screen, and
  `ViewSplit` dims its edit column, makes it `inert` and `aria-busy`, and announces
  "Loading the page…" until the next editor arrives. The editors sit under no `loading.tsx`
  of their own section: the Pages and Templates lists keep their
  `PageSkeleton` inside a `(list)` route group, and the page editor has its
  own `content/pages/<documentId>` route beside the section editors'
  `[section]/[documentId]`, whose skeleton stays for posts and the other
  sections. So page → page, guide → page and template → template keep the
  header and cards on screen; a move across sections (page ↔ template)
  crosses `content/loading.tsx` and still shows `PageSkeleton` while the next
  editor loads. The preview reloads in the new editor when it arrives.
  Each refresh signs a token and makes one uncached draft
  render on the site: at most one every 2 seconds per open editor while
  someone types, none while idle.

### The pages panel

- A page with a page above or under it (`findPagesPanelTop`, from
  `loadLandingPagePlace`: the trail's guide, or else the trail's top page when
  it has pages under it) opens wrapped in `PagesPanel`
  (`components/features/content-editor/pages-panel/`, placed around
  `PageEditorView` by `PageEditorPage`) left of the cards; a page with
  neither has no panel. A guide's pages and an ordinary page tree
  show the same panel.
- From `lg` the panel is a 18.25rem sticky column whose card ("Pages in
  {title}") scrolls inside itself: the top page, then the chapters, each
  folding, with their pages, the open page marked (`aria-current="page"`).
  The tree is `GuideTree` (`components/features/content-editor/guide-tree/`),
  the one the guide builder's sidebar also renders: its `view` sets the
  chosen row, where adding happens (`GUIDE_TREE_ADD_PLACE`: under each
  chapter here, at the list's end in the sidebar), the compact look (rows
  without the Published badge, the page menu laid over the row's end and shown
  on hover, focus or touch), read-only rows and folding. Choosing one is a client navigation: the editor below the
  `content/pages/layout.tsx` remounts, but `PagesPanelMemoryProvider` in that
  layout keeps each tree's folds, scroll and search, so only the open page's
  chapter starts unfolded the first time. "Find a page" shows from 10 pages
  (`PAGES_PANEL_FIND_FROM_PAGE_COUNT`, a `ListSearch` in its compact look:
  hidden label, search icon) and narrows the tree to the matching
  titles and their chapters, with moves off while it does.
- Its hide button stores `platform-pages-panel-hidden`
  (`PAGES_PANEL_HIDDEN_COOKIE`), read by both route trees' layout
  (`resolveIsPagesPanelHidden`), so the choice follows the person. Hidden, a
  show button and the open page's path sit above the editor. Below `lg` that
  row always shows and the button opens the panel as a phone sheet. Both
  buttons are `IconSoloToggle`s, pressed while the panel or sheet shows;
  hiding moves focus to the show button and showing to the hide button
  (`usePagesPanelToggle`).
- Editing reuses the guide builder's tree (`useGuideTree`,
  `GuideTreeContext`): drag, keyboard moves and the page menu's "Move to…"
  reorder and move pages, the + on a chapter and "Add a page" in the footer
  turn into `GuideTitleBox`, and Enter adds a draft (`createSubPageAction`)
  without leaving the open page. An archived site shows none of them.
- "Publish all" with "{count} pages changed" shows in the footer while a page
  other than the open one has unpublished changes. It flushes the open
  page's save, then publishes the tree's changed pages through
  `usePublishPageFamily` and `publishGuideAction`, which reads any page's
  family with `loadPageFamily` (`loadGuide` builds on its `pageFamilyOf`), so an ordinary tree publishes the same way
  as a guide. The header's Publish still publishes the open page only.

### The template editor

- Templates (`/dashboard/content/templates`, and
  `/tenants/<id>/content/templates`) is a list (`TemplateListPage`, loaded by
  `load-template-list.ts`): Template, Status, Used for and Used by ("Not
  used yet" at none), with a "Used for" select (`?kind=`) and a search, sorted
  by name. "New template" (owners only) opens a dialog — Name, Used for
  (starting on Pages) and Start from: Blank or a copy of a template of that
  kind — that saves a draft (`createTemplateAction`) and opens it. Each row's
  menu has Rename (`renameTemplateAction`, a dialog), Duplicate and Delete;
  a template pages use refuses with the in-use dialog, and the last template
  of its kind cannot be deleted — its Delete is disabled with "The only
  template for {kindPlural}." and the trash action refuses `LAST_TEMPLATE`
  (`is-last-template-of-kind.ts`). An editor sees the list with no New
  template and no row menus; on a phone each template is one row.
  `templates/<documentId>` is the editor, `CONTENT_EDITOR_VIEW.TEMPLATE` on
  `ContentEditorPage`, loaded by `load-template-editor.ts`; the back link
  returns to Templates. Every kind of template opens on this same screen, with
  no kind tabs and no choice of template. Its heading is the template's name
  (the breadcrumb ends there too) with a neutral "Template" badge before its
  status, and the line under it reads "For {kindPlural} · used by {count}
  {kindPlural}. Change it here and every {kind} that uses it follows." ("not
  used yet" at none).
- `TemplateEditorView` (`template-editor-view/`) leads with a "Template" card:
  Name, the template's `title` saved like any field, hinted "Only you see it,
  when you choose a template on a page.", and Used by, the pages that use it
  as links to their editors. Up to three are named; past three it names two
  and adds "and {count} more pages" (`USED_ON_SHOWN_TITLES`). None reads "Not
  used yet".
- "Hero" holds one row that opens in place, with Remove; a kind with none
  reads "No hero on {kindPlural}." with "Choose one", which opens "Add a
  section" offering only the template's hero types. The hero is a one-row
  `ModuleSectionsField` with no reordering, its add control replaced by that
  line. "Sections on every {kind}" holds the `modules` field on the sortable
  list under the placement line. A page edits the same hero and sections
  from its editor's "Hero and sections".
- The pages come from `load-template-pages.ts`: those that use the template,
  a page in several languages once.
- The preview, "Preview", shows one of those pages and dims everything but
  the template's hero and sections (`keptModuleIds`, posted as `DIM_REST`),
  with "The {kind}'s own content is dimmed. The template adds what follows
  it." With several pages a compact "Preview with" select
  (`PreviewPageChoice`, shared with the module editor's "Preview on") chooses
  which; with one there is no select, and with none the card reads "No page
  uses this template yet." On a phone it is the Preview tab.
- Publish uses `publishWithSectionsAction` with the template's section, so the
  hero and sections publish with it and every page of the kind changes. The
  shared-change dialog lists the pages outside this template that use a
  changed section — a page reached only through this template is left out
  (`otherPageGroups`) — and offers no copy.

### Saving

Drafts save themselves; Publish is the only explicit act.

- `useDraftAutosave` (`content-document-form/use-draft-autosave.ts`) saves 1
  second after the last change (`CONTENT_DRAFT_SAVE_DELAY_MS`), and at once
  when a field is left. One save is in flight at a time; changes made during
  it go in the next one.
- Each save sends the whole draft and the revision the editor last read to
  `saveContentDraftAction` (`server/content/save-content-draft-action.ts`),
  which checks the draft's `_id` is the route's and its `_type` belongs to the
  section, refuses an archived site, refuses (`READ_ONLY`) a redirect whose
  stored draft or published copy is automatic (`isStoredAutomaticRedirect`,
  `server/content/stored-automatic-redirect.ts`), whatever the request sends,
  and writes only at that revision. The
  content rules are not checked on save: an invalid draft is a fine draft.
- Fields another writer owns are kept: `KEPT_DRAFT_FIELDS`
  (`constants/content-editor.ts`) names them per type, and the save keeps the
  stored value of each over the one sent. A post keeps `postTakeaways`, so
  saving a post never overwrites a summary written into its draft meanwhile.
- The status reads "Unsaved changes", "Saving…", "Draft saved {time}" or
  "Couldn't save" with Retry, in a polite live region. After the first save a
  Published document shows Changed; a Draft stays Draft. A save that leaves
  the draft equal to the published copy discards the draft
  (`settleSavedDraft`) and answers `matchesPublished`, so the
  document shows Published again.
- A failed save retries after 2, 5 and 15 seconds
  (`CONTENT_DRAFT_RETRY_DELAYS_MS`, `use-draft-retry.ts`), then waits for
  Retry, the next change, or the browser's `online` event.
- A save refused as `NOT_ALLOWED` (the editor role was revoked), `NOT_FOUND`,
  `ARCHIVED` or `READ_ONLY` cannot succeed, so it is never retried and later changes do
  not save until Retry; the action logs each one as
  `content_editor.save_draft_refused`, since "Couldn't save" hides the cause.
  The refusals live in `constants/content-draft-save.ts`.
- A save refused as `CHANGED_ELSEWHERE` (someone saved a later revision)
  stops saving and is never retried; the refusal carries the saver's name,
  time and revision, and opens the "changed elsewhere" dialog (below).
- Leaving: an in-app link first finishes the pending save through the
  unsaved-changes guard's `saveBeforeLeaving`, and opens `LeavePageDialog`
  only if that save fails, or straight away once a save has failed or the
  draft changed elsewhere. Leaving any other way (Back, a plain link) sends
  the pending save as the editor closes. Closing the tab with anything unsaved
  shows the browser's leave prompt.
- An archived site never saves.
- A form opened inside another (a page section) joins the outer form's save
  group (`draft-save-group.ts`, `use-draft-save-group.ts`): the header
  status, the leave protection and the preview's refresh read every
  document's save together. It reads "Saving…" while any saves, "Couldn't
  save" with Retry (which retries every one) while any failed, and "Draft
  saved {time}" with the latest time once all are saved. Only the outer form
  registers the unsaved-changes guard, so leaving flushes every pending
  save.

### Publishing

Publish is the only explicit act. `PublishAction`
(`content-editor/publish-action/`) is a primary `LG` button,
in the header and in the phone publish bar alike; it takes the Server Action
it calls, defaulting to the form's `publishContent`, so an editor that
publishes a document together with others can pass its own.

- With nothing to publish (a Published document with nothing unsaved) it
  keeps its "Publish" label, is `isAriaDisabled` and is described by a muted
  "Nothing to publish" (`content-editor/publish-reason/`), first in the
  header's actions row and above the buttons in the phone publish bar; on
  an archived site or an automatic redirect it is `isAriaDisabled` and described by that
  read-only notice.
- Pressing it runs `useDraftAutosave`'s `publishHeld` (`usePublishHold`): it
  holds autosave, flushes the pending save, shows "Publishing…", then calls
  `publishContentAction` (`server/content/publish-content-action.ts`) at the
  revision that save wrote. Edits typed while the publish is pending are not
  saved until it returns; `publishHeld` then saves the latest document at the
  revision the publish returned, even if the editor has closed meanwhile.
  `saveNow` during a publish waits for that save.
- The action re-checks the editor (`requireContentEditor`), refuses an
  archived site, refuses (`READ_ONLY`) an automatic redirect as the save
  does, reads the stored draft alone (`getContentDocumentDraft`, never the
  published copy) and runs the publish checks
  (`server/content/publish-checks/`); a document with no draft is refused
  `NOTHING_TO_PUBLISH` before anything is checked. The checks are
  `validateContentDocument` with the tenant's context, then every rule that
  looks at other documents (`listContentLookupRules`, each through
  `@shinefold/db`'s `contentRules`), at its own level. The plan gate raises
  `MODULES_ENTITLED` to an error for a module whose `_key` is not in the
  published copy, so a module already live stays a warning; the error
  names the plan the module belongs to (`planNames`). Any error
  returns `INVALID` with every problem; warnings never block and come back
  with the success. A check that throws is logged as
  `content_editor.publish_check_failed` and returns `SERVER_ERROR` with
  `hasCheckFailed`, shown as "Couldn’t check this {type} before publishing.
  Try again." Otherwise it publishes at the revision the editor
  read and calls `revalidateContent` with `operation` `create` when there was
  no published copy before, else `update`. A failed revalidation is logged
  and never changes the result.
- Refusals are `CONTENT_PUBLISH_REFUSAL` (`constants/content-publish.ts`):
  `CHANGED_ELSEWHERE` carries the last save as the save action's does and
  opens the "changed elsewhere" dialog, as does a flush refused that way, with
  no "Couldn't publish" toast; `NOTHING_TO_PUBLISH`
  shows `toast.info` "Nothing to publish"; `NOT_FOUND`, `ARCHIVED` and
  `READ_ONLY` show "Couldn't publish. Try again." and are logged as
  `content_editor.publish_refused`.
- Success shows `toast.success` "Published.", the badge turns Published and
  the save status clears; the next save shows Changed. A document whose
  publish date is ahead reads "Schedule" and "Scheduling…" instead, and
  success shows "Scheduled for {date}." and the Scheduled badge ([Scheduling
  a post](#scheduling-a-post)).
- With errors, every field's problem shows, and `PublishProblemsDialog`
  (`content-editor/publish-problems-dialog/`) lists each as a link "{card} ·
  {field}", or "{card} · {field} · {language}" for a per-language field on a
  site with more than one live language, and marks only that language's
  field invalid (a problem inside an article block names the block, "Aside ·
  Kind") over its message on `platform-bad-weak`, with "Back to editing".
  The link is a `LINK` button, since it reveals a field rather than
  navigating.
- A problem in one language's value (`[…, { _key }, 'value']` on a
  per-language field) and every problem of the default-language rule
  (`DEFAULT_LANGUAGE_FILLED`) name a language (`utils/content-problem-language/`).
  When it is not the form's, choosing the problem closes the dialog and
  replaces the address with that language and `?field=<path>`, so the
  editor reopens in it and reveals the field.
- Choosing any other problem closes the dialog and calls the form's `revealField`
  with the problem's full path. It trims the path to the deepest field the
  form renders (`utils/content-field-reveal/`), so a member of a list
  (`['content', { _key }, 'kind']`) or a field inside a rich-text member
  whose insert has a form (`contentFieldAt` walks it through its own type)
  lands on its field; a problem inside any other rich-text member lands on
  the rich-text field. Each container opens itself when the revealed field
  lies under it (`useRevealOpen`): the group tabs, a collapsed card, a list
  row and a rich-text block's form. The field then takes focus
  (`useRevealFocus`).
- Problems only publish finds — a lookup rule's, and the plan gate's
  error — are kept by the form (`use-returned-problems.ts`) and shown at
  their field alongside the form's own, as warnings after a success too;
  each clears when its field, or a field under or above it, changes, and
  all clear on the next publish. A section edited in place sees its own,
  scoped by its place on the page. A problem with no field shows in an
  alert under the header (`content-editor/document-problem-alert/`), an
  error as an error and a warning as a warning, and choosing it in the
  dialog focuses that alert. The form reveals returned problems only when
  there are some, so a clean publish opens nothing.

### Navigation

The Navigation section (`CONTENT_SECTION.NAVIGATION`) opens the site's one
`settings_navigation` document directly, like Site details
(`SINGLETON_EDITORS`); it has no list and no back link. Its editor is
`LinkSetEditorPage` → `LinkSetEditorView` with `NavigationEditorCards`, titled
"Menu", with the home page in the preview pane (`HOME_PREVIEW_DOCUMENT_ID`),
and three cards:

- **Menu:** the menu items as a sortable list (`MenuItemsField`,
  `MenuEntryList`). A `linkRef` and a `linkRefWithSubItems` are both one menu
  item. Each row shows the link's label and where it goes — "Page · {title}",
  "Web address" with the external-link icon, or "{count} items under it" — and
  a link whose page was deleted or trashed shows "The page it pointed to was
  deleted" with "Fix". Opening an item shows its `link` document's own form in
  place (`InPlaceDocument`), then "Under it" with its sub-items as a nested
  list named "Under {title}" and "+ Add an item under {label}". "+ Add a menu
  item" creates a new `link` draft (`createLinkAction`) and adds a plain
  `linkRef` to it, or shows the create-failure toast; an item
  that gains a sub-item becomes a `linkRefWithSubItems` with the same `_key`,
  and turns back into a `linkRef` when its last sub-item goes, since
  `subItems` holds at least one. Removing an item saves the open link forms
  first (`useOpenListRows`, shared with module sections).
- **Brand line:** the tagline's lines as a sortable list ("+ Add a line"),
  noted "Shown beside your logo, one at a time.", and its separator.
- **Header:** the header action, edited in place like a menu item, and "Show
  the language switcher".

Rows read each link's draft and its page from `loadMenuLinks`, and an open
link form reports its edits back (`MenuLinksContext`) so the row follows the
form. Publish publishes the navigation and every changed link in it
(`publishLinkSetAction` bound to the section, through `publishSetCheckedBy`;
the members come from `linkSetMembers`). Before it writes, a changed link used by any other
published document asks first: the shared-change dialog says "This link is
also used in {count} other places" and lists each document with its kind
(`sharedLinkChangesCheck`); it offers no copy. A problem in a link is named
"{link label} · {field}" and opens that item in place at the field.

### Footer

The Footer section (`CONTENT_SECTION.FOOTER`) opens the site's one
`settings_footer` document directly from its row on More, which its back link
returns to. It is the same link-set editor as Navigation (`LinkSetEditorPage`
with `FooterEditorCards`), titled "Footer", with the home page in the preview
pane, and four cards:

- **Link groups:** the groups as a sortable list (`LinkGroupsField`). A row
  shows the group's heading (or "Untitled link group") and "{count} links".
  Opening a group shows its heading field, then its links as a nested sortable
  list named "Links in {heading}" with "+ Add a link to {heading}"; each link
  is a menu-style row edited in place, the deleted-page row included. "+ Add a
  link group" adds an empty group and opens it.
- **Social profiles:** one row per profile (`SocialProfilesField`), titled by
  its platform's name, showing where its link goes. Opening it shows the
  platform choice and the link's form in place. "+ Add a social profile"
  creates a new `link` draft and adds a `socialProfile` pointing at it.
- **Small print:** links and the cookie-settings item in one sortable list
  (`FinePrintField`). "+ Add a link" opens a menu with "Add a link" and "Add the
  cookie settings link"; the second adds a `cookieSettingsItem` without making
  a link, and leaves the menu once the list holds one (`readOnceMemberTypes`
  reads the type's at-most-once rule), so the add row becomes a plain "+ Add a
  link". The cookie row is titled "Cookie settings" and has nothing to edit.
- **About:** About, Address and Copyright name, then "Show the language
  switcher" and "Show the RSS feed link".

Rows, in-place link forms and Publish work as in Navigation: Publish puts the
footer and its changed links live together, and a link also used elsewhere is
named first in the shared-change dialog.

### Publishing a page with its sections

A page's or post's sections are their own module documents, so the page and
post editors hand `PublishAction` a publish set (`actions.publishSet`, read
through `PublishSetContext`): `publishWithSectionsAction` and
`copySectionsForPageAction` (`server/content/`), bound to the editor's
section, which admits only that section's document types
(`bindModuleSectionActions`). The page and template editors take only the
publish, since their sections are the template's and a template has no
"copy for this page". The post editor
wraps both so a successful publish reads the post's summary again, and keeps
its publish-date stamping and scheduling: a scheduled post's changed
sections publish with it.

- Publish is pressable while the page or any of its sections has a draft — an
  open section's own status, else its stored one.
- Pressing it flushes every open section's save as well as the page's and
  sends each section's revision; a section that can't save holds the
  publish. Both actions re-check the editor and refuse an archived site,
  refuse `OWNER_ONLY` unless the viewer may publish the page and every
  gathered section (`canTakeContentAction`), then gather the set (`server/content/publish-set/`): the
  page when it has a draft, and each module its own `modules` and `hero`
  refer to that has a draft (`utils/section-members/`). A page also gathers
  its template and the template's hero and sections that have drafts
  (`page-publish-members.ts`), with problem paths under `template`, unless
  the viewer may not publish the template: then the page publishes without
  it and its sections. A post has no template. `gatherPublishSet` gathers the set, and
  `publishDocumentSet` validates it and writes it, taking the checks to run
  before the write; both actions call them through `runPagePublishSet`, which
  logs each refusal it makes before the write as `PUBLISH_REFUSED`.
- Each document still at the revision the editor sent runs the publish
  checks (`checkDocumentSet`; a stale one is left to the write to refuse); a
  section's
  problem path is prefixed with the section's place on the page, so
  `PublishProblemsDialog` names it "{section title} · {field}", and choosing
  it opens that section in place at the field (`RevealInPlace`).
- Unless told "publish everywhere", the publish asks first: for each changed
  module, its other pages from `listContentDocumentUses` over published
  copies (pages and posts, directly or through a template), leaving out this
  page and its translations and counting a translated page once by its
  default-language title. Any there returns `REFUSED` `SHARED_CHANGES` with
  them, and `SharedChangeDialog` (`content-editor/shared-change-dialog/`, on
  `AlertDialogShell`) shows "This also changes {count} other pages", per
  module "“{title}” is used on more than this page." and "Publishing updates
  it everywhere.", its pages with a new-tab "View" each, and "Publish
  everywhere" (primary, focused), "Make a copy for this page" (the post
  editor only) and "Cancel". On a page, a changed template comes first with
  the other pages that use it (`shared-change-scope.ts`), as in the template
  editor, and the template's own pages are not listed again under each of
  its sections. On a phone it is a bottom sheet with the buttons stacked, Publish
  everywhere on top. Its title line and each module's line are props, so
  every caller words its own. An untitled module or page is named by
  `untitledContentTitle` ("Untitled {type}") here, in a problem's label and
  in a copy's title.
- The set is published in one statement (`publishContentDocuments`) at the
  revisions the editor read, and the site is told once per published
  document. A revision that moved returns `CHANGED_ELSEWHERE` with the
  document's id; an open section shows it as its own "changed elsewhere".
  Success is "Published.": the badge turns Published and each published
  section's row and open form turn Published at the new revision.
- "Make a copy for this page" first refuses `CHANGED_ELSEWHERE`, writing
  nothing, when the page or any gathered section moved past the revision the
  editor sent; otherwise it writes, in one statement at the page's revision
  (`copyModulesForPage`), a new module from each shared module's draft titled
  "{title} (copy)" and the page's draft pointing those sections at the
  copies, keeping their keys; then publishes as above with the copies in
  place. The originals and their drafts are untouched. The editor reloads
  the page and shows "Made a copy for this page and published."

### Publishing a module

A module is published through `publishModuleAction`, on the page publish
path (`runPagePublishSet` with `CONTENT_SECTION.MODULES`) as a set of the
module alone, so the same admission, problem and changed-elsewhere refusals
apply. Its check, `moduleUsesCheck` beside `sharedChangesCheck`, reads the
module's pages over the published copies; when any is live, it returns
`REFUSED` `SHARED_CHANGES` and the same `SharedChangeDialog` asks
"This changes {count} pages" with "Publish everywhere" and "Cancel" — no copy,
since the module is the thing being published (`copyForThisPage` is absent
from its publish set). Publish everywhere publishes the module alone.

### Per-language fields

- The form's language (`use-form-language.ts`) is the chosen language on a
  shared document or a singleton, the document's own `language` on a
  per-language document, and, for a document edited in place inside another
  (a page's modules), the enclosing form's, so a page's sections follow the
  page.
- `ContentField` wraps a `LOCALIZED` field's control in `LocalizedField`
  (`content-document-form/localized-field/`). The control is keyed by the
  language, so an editor that keeps its own state (rich text) starts again
  on a switch. Every input of a per-language document, and a `LOCALIZED`
  field's control on any document, carries `lang` with the language's BCP 47
  tag through `FormField`'s `control.lang` (`TextInput`, `Textarea`, the
  rich-text editor). Image alt text is the image field's own `alt` subfield, so it is
  wrapped the same way.
- Typing into a language with no entry adds
  `{ _key, _type, language, value }`; clearing a value, or emptying a rich
  text, removes that language's entry in any language
  (`utils/localized-field-value/`), because the site shows a stored empty
  value instead of falling back.
- Under the control, in `Text variant="meta"` (`utils/localized-field-notes/`;
  presence is the content model's `hasLocalizedValue`): with the default
  language chosen and its value present, one line per other offered language
  missing it, "{language}: not translated yet", the last words a `TextLink`
  named "{language}: not translated yet, {field}" to the same address with
  that language and `?field=<path>`; with another language chosen, its value
  absent and the default's present, "Not translated yet. Readers see the
  {defaultLanguage} text: {text}", the text cut to 120 characters (rich text
  as plain text) and marked with the default language's `lang`. A field
  empty in every language, and a site with one language, show no line. A
  read-only or locked field shows the lines, and its link only switches the
  language.
- The `?field=` reveal is taken only by a form whose document has that field.
  A field inside a module edited in place on a page links to the page's
  other language, which is another document, so the field is not focused
  there.

### Scheduling a post

A type with a publish date (`PUBLISH_DATE_FIELD_BY_TYPE`, a post's
`publishedAt`) can be published for later; `usePublishDate`
(`content-editor/publish-date/`) reads the draft's date, whether it is ahead of
now (compared at render and re-rendered each minute by `useRelativeTimeTick`),
and formats a date as day, month and time in the person's locale and time
zone.

- Pressing Publish with the date empty first writes the current time to the
  form (`writeFieldValueNow`) and hands that document to `publishHeld`, so the
  flushed save carries it and the post goes live dated the moment it was
  published. A publish that does not succeed (refused, invalid, a failed flush
  or changed elsewhere) clears that date again, so a later publish is dated
  then (`usePublishDateStamp`).
- With the draft's date ahead, Publish reads "Schedule" ("Scheduling…" while
  pending) in the header and the phone publish bar; success shows
  `toast.success` "Scheduled for {date}." and the badge turns "Scheduled ·
  {date}". A Scheduled document with nothing unsaved reads "Nothing to
  publish", as a Published one does.
- The Publishing card's publish date adds "Leave empty to use the moment you
  publish." to its hint when empty and "In the future, so it publishes then."
  when ahead. Under a date ahead an `XS` ghost "Publish now instead" sets it
  to the current time and moves focus to the date; under a Changed post whose
  published copy is still ahead, "Goes live {date}." (`publish-date-follow-up/`,
  rendered inside the field's block through `ContentDocumentCard`'s
  `afterField`).
- The header badge re-derives Scheduled each minute, so a post left open past
  its date reads Published without a reload (`useDocumentStatusNow`).
- A date that has passed shows Publish, Published and none of these hints.
- The site, the scheduled-post purge and the newsletter follow the published
  date ([posts](./posts.md)); moving the date and scheduling again starts a
  run for the new time, and the old run ends on finding the date changed.

### Unpublishing and discarding

The editor's More actions menu (`content-editor/more-actions/`), behind
vertical dots, offers "Unpublish" when the document has a published copy
(Published, Changed or Scheduled) and "Discard changes" when it is Changed,
then a separator, Duplicate (not on a permanent type or an automatic redirect)
and Delete. Each item carries its icon through the shared `IconMenuItem`
(`EYE_OFF`, `UNDO`, `COPY`, `TRASH`), Delete in `platform-bad`; list row menus
keep horizontal dots and show the same Duplicate and Delete icons. A permanent type
(`isPermanentContentType`) never offers Unpublish; Discard changes works on it
as on any document. A Draft permanent document shows no menu, and a read-only
editor (an archived site, an automatic redirect) shows none.

- Both confirm through one `ConfirmDialog`: "Unpublish “{title}”?" / "Readers
  stop seeing it now. It stays here as a draft.", and "Discard your changes to
  “{title}”?" / "It goes back to what readers see now. This can't be undone."
  Copy lives in `contentEditor.revert.UNPUBLISH` and `.DISCARD`.
- For a document whose published copy is dated ahead (Scheduled, or Changed
  while still waiting) Unpublish reads "Cancel schedule" and confirms with
  "Cancel the schedule for “{title}”?" / "It won't go live on {date}. It stays
  here as a draft."; success shows "Schedule cancelled.", failure "Couldn't
  cancel the schedule. Try again." (`revertCopyKey`,
  `contentEditor.revert.CANCEL_SCHEDULE`). It is the same unpublish, so the
  post never goes live and no newsletter is sent.
- Confirming runs `useDraftAutosave`'s `runInsteadOfSave`: it cancels the
  pending automatic save, waits for one in flight, and calls the action at the
  revision the editor read.
- `unpublishContentAction` and `discardContentChangesAction`
  (`server/content/`) share `runContentRevert`. Like `publishContentAction`,
  it admits through `admitContentRevisionAction` and `findSectionDocument`
  (`admit-content-revision-action.ts`): they re-check the editor, refuse an
  archived site and a document outside the section (`NOT_FOUND`); it also refuses,
  for Unpublish, a permanent type (`ALWAYS_PUBLISHED`) and a document a
  published copy still links to (`IN_USE`, "A document in use" above), then call
  `unpublishContentDocument` or `discardContentDocumentDraft` at that revision.
  Refusals are `CONTENT_REVERT_REFUSAL` (`constants/content-revert.ts`);
  `CHANGED_ELSEWHERE` carries the last save and opens the "changed elsewhere"
  dialog. A thrown write is logged as `content_editor.unpublish_failed` or
  `content_editor.discard_draft_failed`.
- Unpublish calls `revalidateContent` with `operation` `delete` and the copy it
  removed. The badge turns Draft, the form keeps its content, and an edit
  whose save was cancelled saves at the revision unpublishing returned.
  `toast.success` "Unpublished."
- Discard reloads the document (`loadContentDraftAction`, through the editor
  provider's `useReloadEditorDocument`), so the form shows the published
  content under the Published badge. `toast.success` "Changes discarded."; if
  the reload fails, `toast.error` says the changes were discarded and asks for a
  refresh.
- A revert that does not succeed resumes the cancelled save. Any other failure
  closes the dialog with `toast.error` "Couldn't unpublish.
  Try again." or "Couldn't discard your changes. Try again."

### Changed elsewhere

`ChangedElsewhereDialog` (`content-editor/changed-elsewhere-dialog/`) is an
`AlertDialogShell` that `EditorDocumentProvider` renders, open while the form holds
a `CHANGED_ELSEWHERE` refusal from a save or a publish.

- The title reads "{name} saved {thing} {time}", naming the account by its
  email address when it has no name, or "Someone saved {thing} {time}" when
  the account no longer exists; `{thing}` is the noun phrase of
  the document's section (`contentSectionOfType`,
  `contentEditor.changedElsewhere.things`: "this topic", "these site
  details", "this item" for any other) so each language can inflect it, and
  `{time}` is relative to when the dialog opened (`ChangedElsewhereTitle`
  mounts with the popup). Under it: "Your edits are still here. Load their
  version to carry on from it, or keep yours as a copy."
- "Load their version" (primary) calls `loadContentDraftAction`
  (`server/content/load-content-draft-action.ts`), which reads the stored
  draft, its revision and status through `findContentEditorDocument`, and the
  documents it points to through `loadReferencedDocuments`.
  `EditorDocumentProvider` (`content-editor/editor-document-provider/`, the
  form provider both `ContentEditorView` and `PostEditorView` wrap their
  page in) keeps the reloaded document and references in state and
  keys the form provider by the revision, so the form remounts on their
  version, the unsaved edits are dropped and saving resumes at the new
  revision; the route then refreshes so a page editor's modules, addresses and
  template sections follow. A failed load shows "Couldn't load their version.
  Try again."
- When the load is refused as not found, someone moved the document to the
  trash (a document leaves the editor no other way), so the editor returns to
  its list (`back.href`) with an info toast from
  `contentEditor.changedElsewhere.trashed`: "This {type} was moved to the
  trash.", one sentence per section so each language can inflect it.
- "Keep mine as a copy" (secondary) calls `createContentDocumentAction` with
  the type and the person's edits: it saves them as a new draft through
  `duplicateContentDocument`, so the address (and a post's publish date and
  takeaways) is cleared, then opens the copy's editor under the list's path. The original keeps the
  other person's content.
- A singleton or one-per-language type (`isPermanentContentType`) offers only
  "Load their version", with the description's last clause dropped, and so
  does a section opened in place: the title names it "this section"
  (`getModulePack`), and their version reloads only that section's
  form.
- The first action takes focus. Escape does not close the dialog, so the
  edits are never discarded without a choice.

### The form engine

- `ContentDocumentForm` renders a document from its content-model description
  (`@shinefold/config/content-model`): one card titled by the type for the
  fields with no fieldset, then a card per fieldset in the order their fields
  appear. A folded card's whole header is one row-variant `Accordion`
  trigger — a chevron that turns when open, then the title at its own width,
  wrapping only when it does not fit — and a publish problem inside it opens
  it. While folded, the header shows beside the title, cut short with an
  ellipsis, the first line of its first filled visible field — a string or
  text field's text, or a choice's option label, reading nested groups in
  field order and skipping images and references — and nothing when none is
  filled. A row-variant trigger is named by its title alone and, while
  folded, described by its summary and trailing node. A folded card whose only field is a group shows
  that group's fields straight under the card's title, which names the
  group; its problem or lock reason still heads the body. A type
  with groups shows a Content/Appearance switch above the cards. A nested
  object is a group of fields under an `h3`, its fields on the same left edge
  as the card's others: a hairline in the card's line colour sits above it and
  below it when a field follows, and two groups in a row share one. A group
  inside a group (or inside a list item) has no hairline and a smaller `h4`.
  Inside a group, a field drops its visible label when the label repeats the
  group's heading or the field is the only one the group shows; the label
  stays the control's accessible name, and its hint, problem and lock reason
  stay visible. Only fields drawn as a `FormField` follow this rule: a switch and
  a reference field keep their own label. A list of items keeps its own layout,
  its heading an `h4` when it sits inside a group.
- `ContentDocumentFormProvider` holds the document, its problems and the change
  handler; `useContentDocumentForm` reads them. `ContentField` renders one
  field by its path, with its label, help, problem, hidden, read-only and lock
  rules, and the form renders every field through it, so a view that places
  fields itself behaves the same. A view that knows more than the content
  model may pass `hint` and `lockReason`, which replace the model's help and
  come before its lock (the post's Newsletter card does, with the subscriber
  count and the reason sending is off). The provider also counts the
  document's publishes in this session (`publishCount`) for a card that
  re-reads what a publish starts.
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
- A `LOCALIZED` field reads and writes one language's value, through
  `useContentField`, which takes the language from the provider
  ([Per-language fields](#per-language-fields)).
- `validateContentDocument` runs on every change. A field's problem shows under
  it once the field has been left; a warning shows in `platform-warn`.
- Each field kind maps to one component in
  `content-document-form/field-kinds/field-kind-registry.ts`: string, text,
  number, URL, switch, dropdown, radio, segmented and tile choices, date, the
  sortable list for an array of objects, the address field for a slug, the
  reference pickers, rich text, the image field, and three kinds an insert
  owns, each resolved from that one field of its content type
  (`utils/content-field-kind/insert-field-kind.ts`): the table grid (the
  table's `rows`, `CONTENT_FIELD_KIND.TABLE`, `field-kinds/table-kind/`), the
  code block's language picker (`CODE_LANGUAGE`, `field-kinds/code-language-kind/`)
  and its line entry (`HIGHLIGHTED_LINES`,
  `field-kinds/highlighted-lines-kind/`). Code shows locked with
  "You can edit this here soon." until its own ticket.
- A rich-text field (`content-editor/fields/rich-text-field/`) builds its
  editor schema from the field's rich-text description, named
  (`paragraphText`, `listedText`, `headingText`, …) or inline on an object (a
  post summary, a table cell), with `to-editor-schema.ts`, and renders the
  shared `PortableTextEditor`. Its toolbar offers only what the description
  allows: Bold, Italic, Underline, Code and Highlight as toggles; subscript,
  superscript and strike-through in a More formatting menu; Bullet list and
  Numbered list as icon toggles with their names as tooltips. A
  type with more styles than paragraph and H2 (`articleText`,
  `expandableSectionText`) puts a style menu first, labelled with the current
  block's style ("Paragraph ▾") and offering the paragraph, H2, H3, H4 and
  Quote styles it allows; the email editor keeps its single Heading toggle.
  That long-form toolbar reads style menu · the marks · Link · More
  formatting · "List" (the bulleted list, an icon toggle named by its
  tooltip) · Quote · Insert in one row, with the numbered list in More
  formatting. Below `md`, or wherever the toolbar is narrower than
  `TOOLBAR_FULL_ROW_MIN_WIDTH`, it keeps the style menu, Bold, Italic, Link,
  Quote and Insert (its icon alone, with a tooltip) and moves Underline, Code
  and both lists into More formatting. The editor's
  own shortcuts (Bold, Italic, Underline, Code), the shared editor's
  `format-shortcut-behaviors.ts` (`⌘⌥0`, `⌘⌥2`–`⌘⌥4` for the styles,
  `⌘⇧X` for strike-through; `Ctrl` off a Mac, matched on the typed digit so
  an AltGr character is still typed; mounted only where the style menu shows)
  and paste conversion run
  against the same schema, so a mark or style the type does not allow cannot
  be written. Article and expandable-section text set at reading width
  (`max-w-prose`), body `text-platform-16` with relaxed leading, H2/H3/H4 at
  `text-platform-20`/`16`/`15` semibold, quotes indented behind a
  `platform-line` rule, with the toolbar sticky under the top bar and, below
  `lg`, under any sticky view tabs (the post's Post/Details tabs publish their height as
  `--platform-sticky-view-tabs`). While the text has focus the toolbar sticks
  one focus-ring width lower, and the ring is drawn in two halves that meet at
  the toolbar's bottom edge — top and sides on the toolbar, sides and bottom
  on the text — so a stuck toolbar keeps the ring closed. Lists show their bullets and numbers. In
  the toolbar the arrow keys move between controls, Home and End jump to the
  first and last, and Escape returns to the text at its selection. Heading text is one line
  (`@portabletext/plugin-one-line`) in the compact shell at a text input's
  height, its highlight on `platform-brand-weak`; pasting into it takes the
  plain text and joins its lines with a space (`one-line-paste-behaviors.ts`).
  The others use the full shell. The editor mounts once the page has
  hydrated, because `@portabletext/editor` reads its store without a server
  snapshot. Emptying a text stores an empty list. On an archived site the text
  is read-only with no toolbar.
- Inserts (`rich-text-field/inserts/registry.ts`) are what a text holds
  between its paragraphs. Each entry names its `_type`, icon, catalogue
  name and hint (`contentEditor.richText.insert.kinds.<type>`), a builder of
  its new value, its summary, its form, and optionally a chooser (a dialog
  that runs before the member is added and supplies its first values) and a
  preview (shown on the card under its head, open or closed); an insert is
  offered where the type's description allows it and the registry holds it.
  Today the registry holds the image, the code block, the aside, the cookie
  list, the expandable section and the table (below). The image (`inserts/image/`, `ICONS.IMAGE`, "From Media, or upload") opens the
  media picker first and adds nothing if it is cancelled; the chosen image
  becomes a `BodyImage` with its asset and the image's alt text from Media.
  Its preview is the image field (`fields/image-field/`) on the member:
  the thumbnail at this use's focal point, "Alt text: {alt}" in
  `Text variant="meta"`, Replace and Focal point, and the "deleted from
  Media" note whose Remove takes the member out; Replace keeps the alt text
  and layout. Its form is Alt text and Layout (the four `IMAGE_LAYOUT`
  choices, named by `contentModel.bodyImage.fields.layout.options`, empty
  meaning Inline), and its summary is the alt text or "No alt text". The code block
  (`inserts/code/`, `ICONS.CODE`, "With a language and filename") stores the
  generated `Code` shape. Its form opens on Language (the languages the
  Studio's code input offers, `CODE_LANGUAGE`, named by
  `contentModel.code.fields.language.options`; no language shows as Plain
  text, as in the Studio), with Filename beside it from `md` and stacked
  below; then Code, in `font-platform-mono` on `platform-surface-2`, keeping
  every space, tab and blank line and scrolling sideways; then Lines to
  highlight ("For example 3, 5–7"), read and written as the stored line
  numbers (`3, 5–7` is `[3, 5, 6, 7]`), an unreadable entry showing "Enter
  line numbers, like 3, 5–7." under the field and leaving the stored lines
  as they were. All four are drawn by `renderField`; Language and Lines to
  highlight through their own field kinds (above). An insert's form receives
  only `firstFieldId` and `renderField`, never the member or a setter, so
  every field it shows is a content field. An emptied value is unset, not
  stored empty. Closed, it reads "{filename} · {language}" when
  both are set, otherwise its first line of code. The aside (`inserts/aside/`,
  `ICONS.COMMENT`, "A note set apart from the text") stores an `Aside` with
  no kind chosen; its form is Kind (the six aside kinds, named by the
  catalogue's `contentModel.aside.fields.kind.options`, which repeat the
  site's names) and Text (a nested paragraph-text field: bold, italic,
  subscript, superscript and links), each drawn by the form's `renderField`, which the block card answers with a `ContentField` at the member's path; the `ContentFieldWriteContext` around the form sends its writes to the editor as well as to the form at once, so a typed field keeps every keystroke while the editor's change arrives later, Undo covers it, and an insert's form imports nothing from the form engine. A localized rich text (a content module's body) offers no insert with a form and keeps such a member as a locked card, because its members sit under a language entry the form engine does not walk. Its summary is "{kind}: {first words of the text}" (twelve words,
  `ASIDE_SUMMARY_WORD_COUNT`, the Studio preview's count). The cookie list
  (`inserts/cookie-list/`, `ICONS.COOKIE`) stores
  `{ _type: 'cookieList' }`, has no form and reads "The cookies your site
  sets, filled in automatically.". The expandable section
  (`inserts/expandable-section/`, `ICONS.UNFOLD`, "Hidden until a reader
  opens it") stores an `ExpandableSection` with no title or content; its
  form is Title (a text input) and Content (a nested expandable-section-text
  field with its own toolbar and insert menu: paragraphs, Heading 4, quotes,
  both lists, the seven marks and links, and the inserts the registry holds
  among image, code block, aside and cookie list — never another expandable
  section or a table). Its blocks are cards inside the section's form, moved,
  opened and removed as in the article. Its summary is its title, or
  "Untitled section". The site renders all five as before. Where
  a text has inserts, the toolbar ends with "Insert ▾" (`ICONS.PLUS`), a
  `MenuSurface` listing each as an icon tile on `platform-pill-neutral` with
  its name and hint, and the text's placeholder reads "Write, or press / to
  insert…". Typing `/` at the start of an empty paragraph opens the same
  items at the caret as a listbox with focus kept in the text, which carries
  `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` and
  `aria-activedescendant` on the selected option (`aria-selected`); the
  match count is announced ("1 block matches"). Typing filters by name and
  closes it when nothing matches, Up/Down move (Home and End stay with the
  text), Enter inserts, Escape closes and leaves the `/`, Backspace past the
  `/` closes it. Inserting puts the member after the
  current paragraph (replacing it when empty, `/` alone, or the `/` command)
  with a new `_key`, selects it, opens its form (which takes focus) and
  announces "{kind} inserted." in the form's polite live region.
- A member with a registry entry is a block card: `platform-surface-2`,
  `platform-line`, `rounded-platform-control`, a head with its kind and
  summary, a group named by both, selected (a `platform-selected-edge` ring)
  by click or by the text cursor. Its `XS` actions are Edit (Close when
  open; only for an insert with a form, with `aria-expanded` and
  `aria-controls` on its form), Move up, Move down and Remove, in a
  `MoreActionsMenu` (`components/shared/more-actions-menu/`, shared with the
  document's actions) below `md`; Move up is disabled on the first member and
  Move down on the last. Moves and removals go through the editor, so Undo
  restores them, and are announced ("{kind} moved up.", "… moved down.",
  "… removed."); Remove moves focus to the end of the block before, or to
  the text. Enter on a selected card opens its form in place under the
  head once the form holds the member, focus moving to its first field;
  Close returns focus to Edit; one form is open at a time. A member with a validator error, or one its insert
  reports it cannot show, carries `platform-bad-weak` and
  `platform-bad-line` with its message, and "Fix" opens its form at the
  field, showing every problem under its fields. On a read-only text a card
  shows its summary and no actions. A member with no registry entry stays a locked card naming its kind with "You can
  edit this here soon." and is kept as it is through editing and saving. A
  `LOCALIZED` rich-text field writes the form language's entry as
  `internationalizedArray<Type>Value`.
- The table (`inserts/table/`, `ICONS.TABLE`, "Up to 6 columns") stores the
  generated `Table`: a new one is three columns by three rows with
  `headerRows: 1`, and new rows and cells carry `_key` and the `row` and
  `cell` types. Its card reads "{columns} columns, {rows} rows". Its form is
  `renderField` of `rows`, whose `TABLE` field kind holds the whole editor
  (toolbar, grid, header toggle and notes) and writes `headerRows` through
  `ContentFieldWriteContext`. The grid is a `table` with `platform-line` borders whose header rows
  (`headerRows`) are `th scope="col"` on `platform-surface-2`. Only the
  selected cell (`platform-selected-tint`, a `platform-selected-edge`
  outline) runs an editor: a one-line `RichTextField` of the cell's
  description (bold, italic, links through the link dialog) named "Row
  {row}, column {column}"; the others show their formatted text and select
  on click. The first cell is selected and focused when the form opens. Tab
  and Shift+Tab move between cells row by row; Tab in the last cell leaves
  the table. Above it a Base UI `Toolbar` (`XS` buttons, 44px below `md`,
  wrapping) holds Row above, Row below, Column left, Column right, Delete
  row and Delete column (`BUTTON_VARIANT.DANGER`); without a selection Row
  below adds a row at the end and the rest are disabled with "Select a cell
  first", each disabled reason its button's `aria-describedby`; the column pair is disabled at six
  columns (`RICH_TEXT_TABLE_MAX_COLUMNS`) with the limit as its description,
  and the last row or column cannot be deleted. Below it, "First row is a
  header" writes `headerRows` 1 or 0 (a stored value above 1 shows checked
  and is kept until unchecked); at the limit "{count} of {max} columns. A
  table can't be wider." in `platform-warn`; from five columns the
  `TABLE_COLUMN_COUNT` warning ("Readers on phones will scroll this table
  sideways…"); and "A cell takes bold, italic and links, nothing else." The
  grid scrolls sideways inside the card. A Studio table wider than six
  columns opens whole, with adding columns disabled; a ragged one has its
  short rows filled with empty cells to the widest row.
- Text links (`rich-text-field/components/link-*`, `links-provider/`) show
  only where the type allows a `linkRef` mark. The Link toggle (`⌘K`, `Ctrl+K`
  off a Mac) is disabled, its tooltip and description reading "Select the text
  to link", until text is selected or the caret is in a link. The dialog ("Link",
  with a Close button by its title, and a bottom sheet below `md`: the shared
  `Dialog`'s `popup.isPhoneSheet`) offers Page or post, Saved link and Web address in a
  segmented control. Page or post searches the `link` type's
  `internalReference` targets with the reference pickers' candidate action;
  Saved link lists the site's published `link` documents
  (`list-saved-links-action.ts`) and reuses the one picked. Each result in
  either list shows its title and, under it, the site path (`/about`) or a
  saved web address in the mono style, cut in the middle as the link card
  cuts it. A page or post result then shows its kind and status ("Landing
  page · Published"); a saved link shows its kind alone. A page's path comes
  from its draft slug, which the candidate action reads for every target type
  in the one request the list makes on open. Saving a page or
  a web address calls `save-rich-text-link-action.ts`, which reuses a
  published link to the same page, or with the same default-language address
  and new-tab choice, and otherwise creates a `link` document named after the
  page or the address's host and path, trimmed to the type's length limit,
  and publishes it. A web address is checked with the `link` type's own rule,
  so a refused one shows `contentModel.rules.LINK_ADDRESS` under the field and
  writes nothing; any other failure shows "Couldn't save the link. Try
  again." and is logged (`content_editor.rich_text_link_save_failed`). In
  article and expandable-section text the dialog also offers "Link to cookie
  settings instead", which writes a `cookiePreferencesLink` mark. Remove link
  takes the mark off the whole linked run. Closing the dialog returns focus
  to the text. On load the field resolves its links once
  (`resolve-rich-text-links-action.ts`); a link whose document, or whose
  page, was deleted is underlined dotted in `platform-bad`, described "Link
  destination deleted", and its dialog says which was deleted. The dialog
  renders beside the field's `FormField`, not inside it, so its own fields
  do not inherit the text's hint.
- Pasting HTML into a field that allows text links (`link-paste/`, a
  `deserialize.data` behaviour the Link toggle registers) keeps every `<a>`
  with an `http:` or `https:` address as a `linkRef` mark: the paste waits for
  one `save-pasted-rich-text-links-action.ts` request, however many links it
  holds, which saves each distinct address as a web link that opens in the
  same tab, through the same reuse-or-create path as the dialog, and the
  card shows each address straight away. Any other `href` (`mailto:`,
  `javascript:`, a relative path), and an address the `link` type refuses,
  arrives as plain text with no "(url)" after it. If the save fails the text
  is pasted unlinked and the toast reads "Couldn't save the link. Try
  again.". A paste with no web link makes no request; a read-only field
  takes no paste.
- A link's card (`link-card/`, a non-modal Base UI `Popover` anchored under
  the linked text) shows after the pointer rests on a link
  (`RICH_TEXT_LINK_CARD_OPEN_DELAY_MS`), or while the text cursor is in one,
  which a click or a tap on the link places. It reads only what the
  field already resolved: the destination's name (the saved link's name,
  else the page's title; none while resolving), its address in the mono face
  shortened in the middle (the site path for a page or post, the full web
  address), "Opens in a new tab", and in `platform-warn` "Not published yet"
  for a page or post with no published copy, or the dialog's deleted wording.
  While a link resolves the card is named "Link". A cookie settings link shows
  "Opens cookie settings". "Open" opens the address on the site in a new tab
  and is absent for a deleted, unpublished or unresolved one; "Edit"
  opens the Link dialog and is absent when the field is read-only. The
  card never takes focus; it renders straight after the field, so Tab from
  the text reaches its actions, and Escape from them returns focus to the
  text. Escape, a press outside the link and card, or the cursor leaving the
  link closes it, as does the pointer leaving both the link and the card
  (`RICH_TEXT_LINK_CARD_CLOSE_DELAY_MS`).
- A `TILES` choice renders `SegmentedRadioGroup` with layout `TILES`: one tile
  per option with its catalogue name and its picture. The pictures are SVG
  files in `assets/option-tile-glyphs/` (alignment, display mode, image shape,
  card style, columns), redrawn from the Studio's pictures in the platform
  glyph tokens; corners and density reuse the Look page's drawings. The
  registry in `content-editor/fields/option-tile-glyph/` is keyed by option
  value, so two consts sharing a value fail to compile; a value with no
  picture shows its name alone. A plan or read-only lock covers
  the whole field: every tile stays focusable, greyed, and the field shows its
  reason.
- A date field is a group named by its label, holding the browser's own date
  and time controls (side by side from `md`, stacked below it). It stores the
  ISO string of the chosen local moment; a day chosen without a time is kept at
  00:00. The hint names the editor's time zone ("Times are in {zone}."), read
  from `Intl` on the client, and an optional filled field offers "Clear".
- A field path may step into an array member by its `_key`
  (`['socialLinks', { _key }, 'platform']`), so a member's fields render
  through `ContentField` like any other.
- The address field (`content-editor/fields/address-field/`), labelled "URL"
  on posts and pages ("URL" is not translated), tidies what is
  typed with `toSlug` from `@shinefold/utils`, offers "Generate from {source}"
  with the source's label in sentence case (German keeps it as written, since
  its nouns are capitalised; a leading acronym is left alone) when the slug names a `source` (the source field's default-language value),
  and describes the input with the full web address: the tenant's primary
  domain, the path prefix for the slug's `urlPreview` page kind
  (`utils/page-address`, from `slugPagePath` in `@shinefold/config/routes`),
  and the slug. An empty address shows the prefix alone. Not in the prefix
  yet: a nested landing page's ancestors, and the `/<lang>/` segment of a page
  in a non-default language. No editable section has a slug field yet.

### The sortable list

`fields/sortable-list-field/`, rendered by `field-kinds/array-of-objects-field/`
for an array whose every member type is an object.

- Each member is a row in a `ul`: a grip "Reorder {title}", its title (the
  type's preview field, else its first text field, else the type's title), its
  kind or problem on the right, and an `XS` Edit. Edit opens the member's form
  in place, labelled by the row title, and reads Close; one row is open at a
  time. Remove sits in the open form's foot and asks nothing. Below 768px the
  title takes its own line and the kind or problem wraps under it, so a long
  title is never cut short beside the Move buttons.
- "Add {item}" is a dashed row at the end that appends a member with a new
  `_key` and opens it; a list with several member types offers them in a menu.
  At the list's `max` rule Add is locked with "You can add up to {max}.";
  below its `min` the list shows its problem.
- A closed member with an error is marked in `platform-bad` and its Edit reads
  Fix, which opens it with every problem inside shown at once.
- A list inside a member is indented under a rule, with "Add an item under
  {title}" as a link; a list nested deeper shows locked.
- A member type in `fields/sortable-list-field/row-summaries/` gets a designed
  row instead of its preview title, one file per type:
  - `pricingTier`: its name, its first price in the site's currency with the
    period ("€12 / month"; "From €9 / month" when starting at; the price
    wording when it has no price), and a `brand` "Highlighted" badge when it
    has a highlight label;
  - `timelineItem`: marker and heading ("2019 · Founded");
  - `stat`: value and label ("98% · Uptime");
  - `logoItem`: its name (its thumbnail joins once media lands).

  An empty one reads "Untitled tier", "Untitled item", "Untitled stat" or
  "Untitled logo". The site's currency is read from the published site
  details (`server/content-editor/load-site-currency.ts`) and handed to the
  form provider; with none set the price shows as a plain number.

- A list of one of those types, or of a tier's prices and features, names
  its add row for the member ("Add a tier", "Add a price", "Add a feature",
  "Add an item", "Add a stat", "Add a logo"; `list-add-label.ts`).
- Reordering: drag the grip (a placeholder holds the drop position); or press
  Space or Enter on the grip to pick the row up, Up and Down to move it, Space
  or Enter to drop and Escape to put it back. Below `md` there is no grip and
  each row has Move up and Move down, disabled at the ends; an open row closes
  with ×.
- Every reorder step is announced through the editor's one polite live region
  (`shared/live-region/`, mounted by `ContentDocumentFormProvider`).
  `shared/sortable-rows/` holds the drag and keyboard reordering apart from
  any form, with `SortableRowGrip` and `SortableRowMoves` for the grip and the
  phone buttons; Pages adds its
  optional `nesting` (right and left arrows, sideways drags) and `onSettle`,
  called once a reorder lands.
- The validation context comes from the tenant on the server
  (`server/content-editor/build-content-model-context.ts`). Its optional
  `documents` are the ones validation can see: a reference to one of them whose
  type its field's `to` does not list is a `MEMBER_TYPE_DECLARED` problem on
  that field, and a reference to a document outside the list is not checked.
  The platform's context passes no documents today.

### Reference pickers

- A reference field is a combobox (`fields/reference-field/`) whose closed
  face shows the chosen document's title, with its kind on the right; an
  optional filled field has Clear. An array of references
  (`fields/reference-list-field/`) is one chip field: the chosen documents as
  chips, each with a "Remove {title}" button (a deleted one's reads "Remove
  the deleted item"), then the combobox's input on the same wrapping line,
  which never offers a document already chosen. Its placeholder is the
  type's `contentDocumentForm.reference.addOne.<type>` copy where one exists
  ("Add a tag"), and "Add {type}" otherwise. Both share `fields/reference-combobox/`,
  and each option is `fields/reference-candidate-option/`: title over kind and
  status, led by the page's icon when the option is a page or post. The
  closed face and each chip keep the chosen page's icon. A picker reads the
  icon from the document's type alone, so an added page there shows Page
  whether or not it is a guide or has sub-pages.
- Candidates load each time the list opens, through
  `listReferenceCandidatesAction` (`server/content/`), so a document created
  since the editor opened is offered without a reload; the spinner shows
  only on the first load, while the last list stays shown on later ones. It re-runs `requireContentEditor`, lists the referenced types'
  live rows for that tenant only, leaves out the document itself and applies
  the field's `REFERENCE_FILTER` (`utils/reference-filter/`): a published
  post; a module the plan allows; one page per translation group, its
  default-language document where there is one; another page in the edited
  page's language. A failed load says so in the list, and the next open
  tries again.
- The documents the edited document already points to are resolved on the
  server when the page loads (`load-referenced-documents.ts`), so a closed
  field and its chips show titles before any list opens. A reference whose
  document is gone from the live rows (deleted or in the trash) shows "The
  {type} it pointed to was deleted" in `platform-bad`.
- `{type}` in the field's copy is the referenced type's title when the field
  points to one type, and the field's label when it points to several.
- A saved link's destination page (`link.internalReference`) shows, under the
  field in `Text variant="meta"`, one line per offered language other than
  the default that the page has no version in: "Not translated into
  {language}. {language} readers go to the {defaultLanguage} page." A version
  in the trash counts as none; a version that has never been published reads
  "The {language} version isn't published yet. {language} readers go to the
  {defaultLanguage} page." instead. The page's versions come from
  `listContentDocumentTranslations` through `listPageLanguages`
  (`server/content/`): loaded on the server with the link
  (`load-link-page-languages.ts`), and again through `listPageLanguagesAction`
  each time another destination is picked (`link-page-languages-note/`). A
  post, a web address and a site with one language show no line, and make no
  query.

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
  `MIN` and `MAX` name their unit from the finding's `measure` param
  (`RULE_MEASURE`: characters for text, items for a list, none for a number):
  "This needs at least 30 characters."

A test walks every type reachable from `CONTENT_SECTION_EDITORS`, its
`inPlaceTypes` included, and every
type a reference among them points to (for its title, the option's kind), and
fails when one of its keys is missing from any catalogue.

### The Media page

`MediaPageContent` loads one page of `MEDIA_PAGE_SIZE` images, the open image
with its uploader's name, and the storage used with the upload allowance in one
`Promise.all` (`server/content/media/load-media-library.ts`); the storage used
is one `sumContentAssetStorageBytes` read, also on an archived site. The address carries the list:
`?search=` (filename or alt text), `?sort=` (`MEDIA_SORT`, newest first by
default), `?usage=` (`MEDIA_USAGE`, every image by default), `?page=` and
`?image=`; `mediaListHref` builds it and
`parseMediaListQuery` reads it, so a reload or Back keeps it. A page past the
end redirects to the last one. A starter placeholder's relative URL, which
only `apps/web` serves, is resolved against `WEB_APP_URL` before it reaches the
grid or the panel.

- **Storage card** (`media/media-view/components/storage-card/`): a `Card`
  under the header, "Storage" with "{used} of {allowance}"
  (`formatByteSize`, capped at the allowance by `toUsageSummary`) and the
  shared `UsageMeter` in `usageMeterTone`'s colour. Under the title it always
  says "Your plan holds {size}.", led from `USAGE_NEAR_PERCENT` by "Nearly
  full." in `platform-warn`, and at the allowance by "Storage full. Delete
  images you don't use, or move to a bigger plan." in `platform-bad`.
  Near or at the limit the real owner gets "See plans" (`UpgradeLinkButton`,
  shown when `canOfferUpgrade`); an editor and an operator do not. Below `md`
  the text stacks above the bar. At the allowance, Upload and the drop tile
  (which reads "Storage full") stay focusable with `isAriaDisabled`, described
  by that note; a dropped file is still taken and refused on its own tile
  (`STORAGE_FULL`), with "See plans" for the owner. Below the allowance, a
  file larger than the space left is refused `NOT_ENOUGH_STORAGE`: "Only
  {left} of storage is left, which isn't enough for this file." with the same
  advice and "See plans" (`storageRefusal` picks between the two). Every page load reads the
  current total, so the bar and the block follow what is stored.
- **Grid** (`media/media-grid/`, prop-driven for the picker), in an "Images"
  card whose header reads "{count} images" (the list's total): the shared
  `ListSearch` box, the Sort `Select` and the Show `Select` ("All images", "In
  use", "Not used") navigate through `useListNavigation`, each back to the
  first page, with no spinner, the tiles showing the twelve-tile skeleton
  meanwhile, so nothing in the toolbar moves. The drop tile, as wide as an
  image tile, comes first and
  opens the file chooser; files dropped anywhere on the grid upload, and the
  rest of the page swallows stray drops. Files in flight show their own tiles
  first; a refused or failed one stays until dismissed. A polite live region
  announces only the latest file to settle (uploaded, refused or failed), and the page refreshes once a file
  is recorded. "No images yet." keeps the drop tile; a search with no match
  says so. A Show choice that finds nothing in a library with images reads
  "Every image is in use." (Not used) or "No image is in use yet." (In use);
  "No images yet." is kept for an empty library, which `isMediaLibraryEmpty`
  checks with one unfiltered count only when a filtered list comes back empty.
  Show narrows the list and its total by the rule the trash refusal uses
  (`listContentAssetsPage`'s `usage`), so an image used only by a trashed
  document counts as not used. Under every choice an image nothing uses
  carries a neutral "Not used" `StatusBadge` over its tile
  (`media-image-tile/`); a used one carries none. The picker has no Show.
- **Detail panel** (`media/media-detail-panel/`): an `aside` card beside the
  grid from `lg`, titled by the filename with "{width} × {height} · {size}"
  under it ("SVG · {size}" for an SVG; `formatByteSize`, in the locale's
  units), then the focal-point control (below) and when and by whom it was
  uploaded. An unknown or trashed `?image=` shows the grid alone. Below
  `lg` the open image replaces the grid, under a Back to Media link that keeps
  the search, sort and page. The panel saves by itself: `AssetAutosaveProvider`
  holds `useAssetAutosave`, which keeps one pending change per kind
  (`MEDIA_ASSET_CHANGE`: the focal point and the alt text, each with its own
  action) and saves them one second (`CONTENT_DRAFT_SAVE_DELAY_MS`) after the
  last change, or at once when asked; it keeps one save in flight
  and sends a change made meanwhile once it returns, and retries a failure
  after 2, 5 and 15 seconds (`useDraftRetry`), then when the browser is back
  online. The card header shows the shared `SaveStatus`
  (`content-editor/save-status/`, the editor's too): "Saving…", "Saved
  {time}", or "Couldn't save" with Retry; it is keyed by image, so opening
  another one starts fresh and a pending change is saved on the way out.
- **Alt text** (`media-detail-panel/components/alt-text-section/`): one
  description per language, the starting text each new use of the image
  copies. A text input labelled "Alt text · {language}" (the site's default
  language first), hinted "Describes the image for people who can't see it.
  Copied into each new use." Under the field, outside it, `AltTextLanguages`
  is a `SegmentedRadioGroup` named "Alt text language": one radio per live
  language, named by the language, the one being edited checked. A language
  with no text that is not being edited carries a small "Not translated"
  marker as its description; the one being edited never does, and no
  language's text is read out on the choice. Choosing one switches the input
  and keeps focus on the radio. A one-language site shows "Alt text" and no
  choice. Leaving
  the field saves every language that is within 250 characters
  (`MEDIA_ALT_TEXT_MAX_LENGTH`) through the panel's save status, keeping a
  longer one at its last saved text, and saves nothing when nothing changed.
  The asset stores a per-language "suggested" mark beside the text
  (`content_assets.alt_suggested_locales`, absent for older assets);
  `updateContentAssetAltText` sets it for the languages saved as suggested
  and clears it for a language whose text changed without it.
  A too-long text shows "Alt text is at most 250 characters." under the
  field, or "{language} alt text is at most 250 characters." while another
  language is shown. `updateAssetAltTextAction` re-checks the content-editor
  gate, refuses an archived site, over-long text or a missing image, trims
  each value, drops the empty ones and saves the map with
  `updateContentAssetAltText`. Nothing on the public site changes, so it
  refreshes nothing. An archived site shows the input read-only.
- **Used on** (`media-detail-panel/components/used-on-row/`): the page loads
  `listAssetUsersAction` beside the image. It lists every live document whose
  draft or published copy refers to the image — a trashed one is left out —
  by its preview title ("Untitled {type}" when it has none), linked to its
  editor where its type has a section in `CONTENT_SECTION_EDITORS` (Site
  details links to the section itself) and as plain text otherwise, joined
  with the locale's list format. "Not used yet." when there are none; the row
  is left out when the uses could not be read.
- **Replace** (`media-detail-panel/components/replace-action/`): a secondary
  button that opens the file chooser for one file and uploads it through
  `uploadMediaFile`, the grid upload's own per-file step, with the image's id
  as `replacedAssetId`. `MediaReplaceProvider` holds the state, so while it
  runs `ReplaceStatus` shows `MediaUploadProgress` (the grid tile's own:
  "Uploading… {percent}%" on a meter named after the image, then
  "Processing…") above the focal-point control, which stays mounted but
  inert; one always-mounted status region announces each phase once. Replace
  is held, and Delete is held with "A new file is being uploaded." Success
  is a `toast.success` "Image replaced." and a refresh: the panel shows the
  new file, size and dimensions with the same alt text and focal point. A
  refusal, from the quick check (counting the old file's size as free) or
  the server, shows its catalogue line in an `Alert` above the image; any
  other failure is a `toast.error` "Couldn't replace the image. Try again."
  An archived site offers no Replace.
- **Delete** (`media-detail-panel/components/delete-action/`): a `DANGER`
  button sharing the actions row with Replace. For an image in use it is
  `isAriaDisabled`, with "In use on {count} pages, listed under Used on, so
  it can't be deleted." under the actions as its description, pointing at
  the linked list above it; while the uses could not be read it
  is disabled the same way, described "Couldn't check where this image is
  used. Reload to try again." Otherwise `ConfirmDialog` asks
  "Delete "{filename}"?" / "You can restore it from Trash for 30 days.", and
  `moveAssetToTrashAction` (the content gate; refuses an archived site;
  `REFUSED` with the count when the image came into use meanwhile, shown in
  the same words) moves it to the trash. Success returns to the grid with
  "Moved to Trash."; anything else is a `toast.error` and a refresh. The trash copy lives in
  `contentEditor.trash` for the document trash to reuse.
- **Archived**: the notice shows, with no Upload, no drop tile, no Delete and
  nothing editable in the panel.

### Focal point

`FocalPointControl` (`fields/focal-point-control/`) draws the image at its
natural ratio, up to the panel's width and 16rem tall, with the point at the
image's `focal_x`/`focal_y`, or at the centre when it has none. Pressing on the
image moves the point there and dragging moves it (a crosshair cursor, a 44px
touch target below `md`). The point is a `slider` with `aria-roledescription`
"focal point", `aria-valuetext` "{x}% from the left, {y}% from the top" and
`aria-valuenow`/`-valuemin`/`-valuemax` on the horizontal axis;
the arrow keys move it 1%, Shift with an arrow 10%, and Home centres it. Every
position is a whole percent, clamped to the image. Under it, Wide (16:9),
Square (1:1) and Tall (4:5) previews, each 54px high and centred in a third
of the row so all three stay inside the panel at any width, cover their box
at the point, as
`next/image` does on the site, and follow it while it moves; they are hidden
from screen readers. Read-only (an archived site), the point shows and nothing
moves it.

`updateAssetFocalPointAction` re-checks the content-editor gate, refuses an
archived site or a missing image (`MEDIA_ASSET_REFUSAL`) and saves the point
with `updateContentAssetFocalPoint`. It then returns, and in `after()` calls
`revalidateAssetUsers`,
which sends `revalidateContent` an `update` for every document whose published
copy uses the image, with that copy as before and after. A failed lookup or
call is logged and never reaches the editor: the point stays saved. The
panel retries a failed save by itself, but never a refused one, which only
Retry sends again.

### Image fields

`ImageField` (`fields/image-field/`) is the image kind's component. Empty, it
shows a 3:2 frame, "No image chosen." and an `SM` Choose. Chosen, it shows the
thumbnail at this use's focal point (else the image's), the filename and size,
and `XS` Replace and Focal point, plus a ghost Remove when the field is
optional; each button's name carries the field's ("Replace cover image"). Alt
text sits below as the field's own `alt` subfield, through the form's
per-language handling, once an image is chosen. An image deleted from Media
shows a `platform-bad-weak` note with Choose and Remove; an image that failed to
load says so with Retry. Choosing or removing keeps focus on the field's Choose
or Replace button. Read-only or locked,
no button shows.

`EditorImagesProvider` (`media/editor-images-provider/`), inside the form
provider, calls `getFieldImagesAction` once with the distinct image asset ids the
opened document refers to (none, no call); an id it does not return is a deleted image. The picker's
listing is kept there too, so it loads once per editor.

`MediaPicker` (`media/media-picker/`) is the wide "Choose an image" dialog (a bottom sheet below `md`, Choose and Cancel stacked): the
Media grid in choosing mode (a radio group of tiles) with search, sort, pages
and the drop tile, loaded through `listMediaAction` on first open, with focus
in the search box from the moment it opens, while the list is still loading. Enter or a double-click on a tile chooses it; Choose stays
disabled until one is picked. A file uploaded there is chosen once it is
recorded, only while that picker is still open with nothing else chosen, and
only the first of several; the rest stay in Media. Its arrival is announced from
outside the dialog, and one that cannot be read back says so in the picker.
Paging, searching or sorting clears the pick. Choosing writes `{_type, asset}`, keeps the alt text, fills each
empty language's alt text from the image's, and drops this use's hotspot;
Remove clears the field. "Focal point for this use" writes
`hotspot {x, y, width: 1, height: 1}` on Done, and "Use the image's focal
point" removes it.

### Media upload

An image goes from the browser straight to the Blob store, because a function
request carries at most 4.5 MB. `useMediaUpload` (`content-editor/media/`)
checks each file's reported type and size, takes up to
`MEDIA_UPLOAD_BATCH_FILES` per drop and uploads `MEDIA_UPLOADS_IN_FLIGHT` at a
time with `upload()`, then calls `recordMediaUploadAction`. Each file moves
through `MEDIA_UPLOAD_PHASE`: uploading (with progress), processing, then done,
refused (with its catalogue line) or failed.

- **Token** — `POST /api/content/media-upload` issues a client token only to a
  content editor of a live Postgres site, for a path under
  `tenants/<tenantId>/media/` and a declared size within the plan's
  `mediaUploadBytes` and what is left of `mediaStorageBytes`. The token allows
  the six `ACCEPTED_MEDIA_TYPES` up to the smaller of the two. No
  upload-completed webhook is used.
- **Record** — the action re-runs the gate, confirms with `head` that the URL
  is in our store under this tenant's media folder (else `UPLOAD_NOT_OURS`,
  and the file is left alone). A URL a `content_assets` row already uses is
  refused the same way before anything is stored or deleted, so a repeated
  submit never counts a file twice or deletes a file in use. It then downloads
  the file and decides from its bytes: the
  type, the size against the per-upload limit and the storage left, each side
  at most `MEDIA_MAX_DIMENSION_PX`. Only the folder and a single segment are
  checked, since Blob adds a random suffix to the name. An SVG is always
  written again sanitised, and a raster file whose served type is wrong is
  written again; the original is deleted as soon as the new copy exists,
  before the row is written, so an unsanitised SVG is served only between its
  upload and its record. A JPEG's EXIF orientation 5–8
  swaps its recorded width and height. A raster image gets a 16 px WebP blur
  placeholder from `sharp`, turned upright, whose input-pixel limit refuses a
  decompression bomb. `recordContentAsset` writes the row and takes it back
  when the tenant's fresh total then exceeds `mediaStorageBytes`, so racing
  uploads never exceed the allowance (`storageRefusal`). A tenant's `url` is
  unique in `content_assets`, so of two records of one file racing past the
  first check, one writes the row and the other is refused as
  `UPLOAD_NOT_OURS` and keeps the file. A URL is unique per tenant, not
  globally, because every tenant's starter placeholder images share theirs. The filename is trimmed
  to its last segment and `MEDIA_FILENAME_MAX_LENGTH`. Any refusal or failure
  after the ownership check deletes every copy written; a file left unrecorded
  is removed by the daily sweep.
- **Replace** — the token route and the record action take an optional
  `replacedAssetId`. `resolveMediaUploadAllowance` loads that image and counts
  the storage as if its stored file were gone (`isStoredAssetFileUrl`, the
  rule storage totals use, so a starter placeholder's static path counts
  nothing), and an image no longer live is refused as
  `UPLOAD_NOT_OURS`. The record action then writes the file through
  `replaceContentAssetFile` (`saveMediaUpload`), which keeps the id, alt text
  and focal point. It passes the plan's `storageLimitBytes`, and the swap
  happens only when the stored total, the old file counted out and the new
  one in, stays within it, so a site already over its limit (a downgraded
  plan) cannot replace even with a smaller file. `takeBackReplacedFile` then
  takes a fresh total and puts the old file back when a racing replace or
  upload filled the space, so two at once may both be refused, never both
  kept. A refusal is `STORAGE_FULL` or `NOT_ENOUGH_STORAGE` with
  `{left}`, as for an upload, and deletes only the
  new file. When that recheck throws, it may or may not have put the old
  file back, so the old file is kept and
  `media.replace_limit_recheck_failed` is logged. Otherwise, on success the
  action deletes the old file with `deleteBlobBestEffort` unless it is a
  placeholder's static path. Every replace that committed tells the site
  through `revalidateAssetUsers` after the response.
  An image trashed meanwhile is refused as `UPLOAD_NOT_OURS` and the new file
  deleted.
- **Shared with the brand uploads** — `readImageUpload`, the detected-type map
  in `server/uploads/image-format.ts`, `readSanitizedSvg`, `putPublicBlob`,
  `refusedOutcome` and `formatByteSize`. Brand kinds, favicon squareness and the `FormData` path
  stay brand-only.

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
- The guard admits an Editor; what the Editor may then do is
  `canTakeContentAction(viewer, type, action)`, for create, duplicate, edit,
  publish, unpublish, discard and move to trash. A viewer who can manage the
  site (the owner or an operator) may do all of them. An Editor may do none of
  them on a type of an owner-only section (`OWNER_ONLY_SECTION_TYPES`:
  templates, navigation, footer, redirects, site details), and may not
  unpublish or move to trash a type of the Pages section; posts are not in it.
  It never reads `membership.role` or `viewer.isOwner`.
- Create (keep mine as a copy included), New sub-page, New guide, a new
  section from the module picker, duplicate,
  save draft, the guide setting matched across languages, move page, reorder
  pages, publish, unpublish, discard, move to
  trash, save summary and write again ask it after the guard, for the document
  they write, and refuse with `REFUSED` `OWNER_ONLY` before any other read or
  write; create and duplicate show "Only the site owner can do this." Restore,
  the reference candidates and every read ask nothing more.
- The screens ask the same function: the list, page tree and editor pages put
  the viewer's `canManage` in `ContentViewerProvider`, and `viewOnlySectionOf`
  names the owner-only section an Editor is looking at. On that section's list
  (Redirects) an Editor gets no New and no row menu, and on its document (a
  redirect, Site details) every control in its read-only look, with no Publish,
  phone publish bar, More actions, save status or "Add section", and no
  autosave; Navigation, Footer and a template show the same way, and a
  template's hero and sections are listed with no Edit to open them in place
  (`ModuleSectionsField` drops `ListRow`'s toggle). Both carry an info `Alert` under
  the header: "Only the site owner can change {section}." On a page's editor
  and in the page tree's row menu an Editor gets no Delete or Unpublish, and
  More actions ends with "Only the site owner can delete or unpublish pages."
  Posts, the sidebar, More and Trash are unchanged for an Editor.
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
- `apps/platform/src/components/features/content-editor/page-tree-page/`
- `apps/platform/src/components/features/content-editor/guide-builder-page/`
- `apps/platform/src/server/content/reorder-section-pages-action.ts`
- `apps/platform/src/server/content/move-page-action.ts`
- `apps/platform/src/server/content/create-sub-page-action.ts`
- `apps/platform/src/server/content/create-content-document-action.ts`
- `apps/platform/src/server/content/duplicate-content-document-action.ts`
- `apps/platform/src/server/content/create-translation-action.ts`,
  `load-page-translations.ts` and `open-page-translation.ts`
- `apps/platform/src/components/features/content-editor/translation-missing/`
- `apps/platform/src/server/content/content-trash-access.ts`, the four
  trash actions beside it and `delete-trashed-files.ts`
- `apps/platform/src/components/features/content-editor/content-trash-view/`
- `apps/platform/src/components/features/content-editor/content-actions-menu/`
- `apps/platform/src/components/features/content-editor/content-editor-page/`
- `apps/platform/src/components/features/content-editor/content-document-form/`
- `apps/platform/src/components/features/content-editor/page-editor-view/`
- `apps/platform/src/components/features/content-editor/content-preview-pane/`
- `apps/platform/src/server/content/resolve-content-preview-action.ts`
- `apps/platform/src/server/content/load-template-module-pages-action.ts` and
  `apps/platform/src/server/content-editor/load-template-module-pages.ts`
- `apps/platform/src/components/features/content-editor/module-sections-card/`
- `apps/platform/src/components/features/content-editor/post-editor-page/` and
  `apps/platform/src/server/content-editor/bind-module-section-actions.ts`
- `apps/platform/src/components/features/content-editor/fields/`
- `apps/platform/src/server/content/list-reference-candidates-action.ts`
- `apps/platform/src/server/content/save-rich-text-link-action.ts`
- `apps/platform/src/server/content/resolve-rich-text-links-action.ts`
- `apps/platform/src/server/content/list-saved-links-action.ts`
- `apps/platform/src/server/content/save-content-draft-action.ts`
- `apps/platform/src/server/content/load-content-draft-action.ts`
- `apps/platform/src/server/content/read-post-summary-action.ts`,
  `load-post-summary.ts`, `load-post-editor-setup.ts` and
  `save-post-summary-action.ts`
- `apps/platform/src/components/features/content-editor/post-editor-view/`
  (`use-post-summary.ts`, `components/summary-card/`,
  `components/summary-dialog/`)
- `apps/platform/src/server/content/load-content-document-action.ts`
- `apps/platform/src/components/features/content-editor/changed-elsewhere-dialog/`
- `apps/platform/src/components/features/content-editor/editor-document-provider/`
- `apps/platform/src/app/api/content/media-upload/route.ts`
- `apps/platform/src/server/content/media/record-media-upload-action.ts`
- `apps/platform/src/server/content/media/save-media-upload.ts`
- `apps/platform/src/components/features/content-editor/media/use-media-upload.ts`
- `apps/platform/src/components/features/content-editor/media/media-page-content/`
- `apps/platform/src/server/content/media/load-media-library.ts`
- `apps/platform/src/server/content/media/update-asset-focal-point-action.ts`
- `apps/platform/src/server/content/media/revalidate-asset-users.ts`
- `apps/platform/src/server/content/media/list-media-action.ts`
- `apps/platform/src/server/content/media/get-field-images-action.ts`
- `apps/platform/src/components/features/content-editor/media/media-picker/`
- `apps/platform/src/components/features/content-editor/media/media-detail-panel/use-asset-autosave.ts`
- `apps/platform/src/components/features/content-editor/save-status/`

## Tests and stories

Co-located tests cover the guard, the sidebar and breadcrumb entries, the More
view, both content layouts and More pages, the list routes, view, query,
filtering and New/Duplicate/Delete actions, the trash actions, view and days-left count, the page tree's build, placement rules,
view and reorder, move and sub-page actions, what an Editor sees on owner-only content and pages, the template on create, the editor routes and view, the page and post editors'
section cards, sections opened in place and their shared save status, layout, preview pane, frame messages and preview action, template card and their loaders, the form
engine's behaviour, autosave and the save action, the "changed elsewhere"
dialog and the load action, the post's Summary card, dialog and its read and
save actions, the post's AI suggestions and their action (with a parity test
against the AiField board's field states, SEO card, introduction and Summary
count, and one against the AiPhone board's SEO card at phone width), the reference pickers, their
candidate action and filters, the text-link dialog and its save and resolve
actions, the catalogue's completeness, the media upload's
token route, record action and client hook, the Media pages, grid, view,
detail panel (its focal point's and alt text's autosave) and list query, the
alt-text action, and the focal-point control, action and site refresh, the image field with its picker and focal
point, its value helpers, and the list and field-image actions.
`apps/platform` has no Storybook, so the pickers, the image field and the
focal-point control have no stories; the Chromium parity
project cannot load `next/image` yet, so the control has no parity test
either.

The flow spec `apps/platform/e2e/content-editor.spec.ts`, run by hand against
dev on the Postgres QA site, takes a topic through the whole cycle as the
owner: New, typing a title and description until "Draft saved", a reload that
still shows them, Publish ("Published." and Published in the list), Delete to
the trash, Restore, Delete again and Delete forever. Signed in as the editor, a
topic moved to the trash shows Restore but neither Delete forever nor Empty
trash. Each test deletes its topic for good as the owner when it ends, so runs
repeat. Its shared steps are `e2e/helpers/content-editor.ts`,
`e2e/helpers/topics.ts` and `e2e/helpers/content-trash.ts`.

The flow spec `apps/platform/e2e/content-rich-text.spec.ts`, run the same way,
takes rich text through save, publish and reload as the owner. In a new
person's Bio it makes one word bold from the toolbar and another italic with
the shortcut, and links a phrase to the first page the link dialog offers; in a
new FAQ entry's Answer it makes a bulleted list of two items and links a phrase
to a web address that opens in a new tab. After Publish and a reload it finds
the bold, italic and linked words and the list, reopens the web-address link to
find its address and "Open in a new tab" kept, and finds each link's document
Published in Links. It deletes the person, the FAQ entry and the link documents
it created for good when it ends; a page link that reused a saved link already
on the site is left in place. Its steps are in `e2e/helpers/rich-text.ts`,
`people.ts`, `faq.ts` and `links.ts`, and the linked text in the field carries
the `RICH_TEXT_LINK_TEST_ID` test id.

The flow spec `apps/platform/e2e/media.spec.ts`, run the same way as the
owner, uploads `e2e/fixtures/media/qa-image.png` under a name unique to the run
with Upload and sees its tile; opens it, moves the focal point with the arrow
key until "Saved", and types alt text that a reload still shows. It then
creates a QA person, chooses the image in the picker and sees the alt text
filled, and publishes. Back in Media the person is linked under Used on and
Delete is unavailable, described "In use on 1 page". Removing the image from
the person and publishing leaves it "Not used yet."; it is deleted, then
deleted forever from Trash. A second test uploads
`e2e/fixtures/media/not-an-image.png`, a text file, and sees it refused with
"Choose a JPEG, PNG, WebP, AVIF, GIF or SVG image.". Each run deletes its
person and image for good when it ends, so runs repeat; a run costs two small
Blob uploads and their deletes. Its shared steps are `e2e/helpers/media.ts`
and `e2e/helpers/people.ts`.

The flow spec `apps/platform/e2e/post-editor.spec.ts`, run the same way,
writes a post as the owner: New post, a title, an introduction and a line of
body, the seeded "Shinefold QA" author and "Getting started" topic (named in
`e2e/helpers/qa-fixtures.ts`), and "Send to subscribers" switched off so a run
emails no one, until "Draft saved". Publish shows "Published." and Published in
Posts, and the site's blog index, reloaded for up to a minute, shows the title.
A second post dated the next day shows Schedule and becomes Scheduled in Posts;
its address answers 404 and the blog index does not list it. Each test deletes
its post for good when it ends, so runs repeat. Its steps are in
`e2e/helpers/posts.ts`, and the reload-until-shown loop it shares with the Look
and sign-up specs is `e2e/helpers/public-site.ts`.

The flow spec `apps/platform/e2e/pages-and-modules.spec.ts`, run the same way,
builds pages from modules as the owner. It publishes a QA link to a web
address, since a call-to-action button takes its label from a saved link, then
creates a landing page and adds a new Call to action from "Add section". In
the section it types a heading, a line of text with one word made bold with the
shortcut, and a button choosing that link; it waits for "Draft saved", finds
the heading in the preview frame, reloads, publishes, and finds the heading, the
bold word and the button's label on the page's address on the site. A second
test publishes a Call to action on one new page, adds it from the library to
another, changes its heading, chooses "Make a copy for this page" when Publish
reads "This also changes 1 other page", and finds the new heading on the second
page and the first heading on the first. Each test deletes its pages for
good when it ends, and the first also takes the button off its module and
deletes its link, so runs repeat; the modules a run creates stay in the
library, unused. Its shared steps are `e2e/helpers/module-picker.ts` and
`e2e/helpers/module-sections.ts`.

The flow spec `apps/platform/e2e/content-languages.spec.ts`, run the same way
on the Postgres QA site, which stores English as its default and Dutch as a
live additional language, translates a page as the owner: in Pages, New →
Page with a title, an address and an English heading unique to the run until
"Draft saved", then Publish. Choosing Dutch shows "There's no Dutch version
yet."; "Create Dutch version" opens the copy still carrying the English
heading, which takes a Dutch title and heading that a reload still shows, and
is published. In Modules with Dutch chosen it opens "About the Author", the
call to action the Dutch Home uses, notes its Dutch heading, types one unique to
the run until "Draft saved", and publishes it, choosing "Publish everywhere" when asked. The site, reloaded for
up to a minute, shows the page's Dutch heading at `/nl/{address}`, the module's
at `/nl` and the page's English one at `/{address}`. When it ends it puts the
module's Dutch heading back and moves both versions of the page to the trash
and deletes them for good, so runs repeat. Its steps are in
`e2e/helpers/pages.ts`, `e2e/helpers/content-language.ts` and
`e2e/helpers/modules.ts`.

## Related

- [Embedded Studio](embedded-studio.md) — what a Sanity site has instead.
- [Platform shell](platform-shell.md) — the sidebar and breadcrumb this adds to.
- [Content editor boards](../design-reference/content-editor/README.md) — the
  canvas's 14 boards as static pages, and the tickets that build each one.
