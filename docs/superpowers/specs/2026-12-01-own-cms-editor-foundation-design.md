# Own CMS: editor foundation design

The design behind epic #8390, "an owner edits a document in the platform". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the store it writes to is `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`; the descriptions it renders are `docs/superpowers/specs/2026-12-01-own-cms-content-model-design.md`; the endpoint a publish calls is in `docs/superpowers/specs/2026-12-01-own-cms-read-path-design.md`.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from six of its boards: `#artboard-Main`, `#artboard-PageEditor`, `#artboard-ModulePicker` (the publish and "changed elsewhere" dialogs only), `#artboard-SiteParts` (sortable repeater, Trash, delete confirmation), `#artboard-PostEditor` (date, reference and many-reference fields only) and `#artboard-PagePhone`.

## What this epic delivers

- A Content section in the sidebar of a site on the Postgres source, with its routes, open to the Owner, Editors and operators.
- One list table for every content list.
- A form engine that renders any document from its content-model description.
- Six field components the platform lacks: date and time, reference picker (one and many), sortable list and repeater, option tiles, a switch that reveals fields, and the address field with its URL preview.
- Automatic draft saving, Publish with its list of problems, the "changed elsewhere" state, and a 30-day trash.

Every later editor epic builds on these. The epic is done when Topics, Tags, Links and Site details are fully editable on a Postgres site, and People and Reusable blocks are editable except for their image and rich-text fields, which arrive with the media and rich-text epics.

## Who sees what

| Viewer                    | Content section | Edit, save, publish | Move to trash | Restore | Delete forever, Empty trash |
| ------------------------- | --------------- | ------------------- | ------------- | ------- | --------------------------- |
| Owner                     | Yes             | Yes                 | Yes           | Yes     | Yes                         |
| Operator viewing the site | Yes             | Yes                 | Yes           | Yes     | Yes                         |
| Editor                    | Yes             | Yes                 | Yes           | Yes     | No                          |
| Reader                    | No (404)        | —                   | —             | —       | —                           |

- A site on the Sanity source keeps its Studio item and has no content routes; they answer 404.
- The full Editor limits (no deleting or unpublishing pages; no templates, navigation, footer, redirects or site details) are epic #8396's. Until it lands, an Editor may do everything in the table above on the types this epic makes editable. The two owner-only trash actions are built here with their gate, because adding the gate later would mean changing a shipped action.
- One guard, `requireContentEditor(tenantId)` in `apps/platform/src/server/auth/`, wraps `requireTenantMembership` and admits an OWNER or EDITOR membership or an operator's virtual membership on a tenant whose content source is Postgres; anything else is `notFound()`. Every content Server Action calls it. The owner-only trash actions read `viewer.canManage` from its result.
- An archived site: every control read-only under `ArchivedTenantNotice`, and every content action refuses with `REFUSED` and the existing archived reason.

## Routes and sidebar

| Route                                       | Shows                                             |
| ------------------------------------------- | ------------------------------------------------- |
| `/dashboard/content/more`                   | The More page: one link row per item under More   |
| `/dashboard/content/<section>`              | That section's list                               |
| `/dashboard/content/<section>/<documentId>` | The document's editor                             |
| `/dashboard/content/site-details`           | The `settings_site` editor directly (a singleton) |
| `/dashboard/content/trash`                  | Trash                                             |
| `/tenants/{tenantId}/content/…`             | The same pages for an operator                    |

The sections this epic opens are `topics` (`blog_topic`), `tags` (`blog_tag`), `people` (`person`), `reusable-blocks` (`block_faq`, `block_testimonial`, `block_feature`) and `links` (`link`). The section-to-types map is a const in `apps/platform/src/constants/content-editor.ts`, so later epics add a row each.

The sidebar's Content section on a Postgres site lists, in this order: Pages, Posts, Modules, Templates, Media, Navigation, More. Each item appears only once its section exists, so this epic adds More alone; Pages, Posts, Modules, Templates, Media and Navigation are added by their own epics into the fixed order. More is a page, not a nested menu, because the sidebar has no nested items and its collapsed rail has room for none. The More page lists Topics, Tags, People, Reusable blocks, Links, Footer, Redirects, Site details and Trash in that order, again showing only the ones that exist.

The topbar breadcrumb, not the page, carries the path: Overview / More / Topics / "Product". The board draws a breadcrumb above the title because it draws no topbar; the shell already has one.

## The element inventory

The boards set layout, elements and states. Their sizes, radii and colours are drawn by hand; where one differs from the platform standard (`.claude/skills/platform-ui-practices/SKILL.md`, which says the skill wins over a mock), the platform value wins and the table says so. Colours are named by token from `apps/platform/src/styles/platform-theme.css`.

### Colours

| Board value                      | Used for                                       | Token                                                           |
| -------------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| `#f6f7f9`                        | Page ground                                    | `platform-bg`                                                   |
| `#ffffff`                        | Cards, rows, inputs, dialogs                   | `platform-surface`                                              |
| `#fbfbfd`                        | Table head, a fixed row, the toolbar           | `platform-surface-2`                                            |
| `#eef1f6`                        | The Scheduled pill ground                      | `platform-surface-head`                                         |
| `#e5e7eb`                        | Card, row and table borders                    | `platform-line`                                                 |
| `#eef0f3`                        | Row dividers; a card head's rule; neutral pill | `platform-line-2`; `platform-pill-neutral`                      |
| `#878f9d`                        | Input and button borders; the dashed add row   | `platform-control-line`                                         |
| `#12141a`                        | Text; primary button; open-row frame           | `platform-text`; `platform-brand`; `platform-selected-edge`     |
| `#2a303b`                        | Neutral pill text; field label                 | `platform-brand-strong` (pill); `platform-text` wins for labels |
| `#5b6472`                        | Descriptions, hints, meta, table heads         | `platform-muted`                                                |
| `#7a8394`                        | Grip glyph; "None yet"                         | `platform-faint` for the grip only; `platform-muted` for text   |
| `#e7f6ee` / `#16794d`            | Published                                      | `platform-ok-weak` / `platform-ok`                              |
| `#fdeee4` / `#9a3d0b`            | Changed; "3 more days"                         | `platform-warn-weak` / `platform-warn`                          |
| `#fdeceb` / `#b42318`            | A problem; a refused row; danger text          | `platform-bad-weak` / `platform-bad`                            |
| `#dd6152`                        | An invalid field's border; danger outline      | `platform-bad-line`                                             |
| `#fff1c2`                        | Sample pill; "Used on N pages"                 | `platform-brand-weak`                                           |
| `#ffc233`                        | Sidebar current bar; preview outline           | `platform-follow-mark`; `platform-highlight`                    |
| `#eef0f3` / `#d9dde4`            | Sidebar ground and edge                        | `platform-side` / `platform-side-line`                          |
| `0 12px 40px rgba(16,24,40,.14)` | Dialog shadow                                  | `shadow-platform-lg`                                            |
| `0 -4px 12px rgba(16,24,40,.08)` | Phone publish bar                              | `shadow-platform-unsaved`                                       |

### Sizes and shapes

| Element              | Board                                            | Built as                                                                           | Wins                       |
| -------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------- |
| Page title           | 22px, 600                                        | `PageHeader` title, 24px                                                           | Platform                   |
| Status pill          | 12px, 500, 20px line, 9px padding, round         | `StatusBadge`, 11.5px, 600                                                         | Platform                   |
| Card                 | 12px radius, 1px `line`                          | `Card`, `rounded-platform` (6px)                                                   | Platform                   |
| Card head            | 14px 600, 14px × 16px padding, `line-2` rule     | `Card.Header`, 15px 650, its own padding                                           | Platform                   |
| Card head right text | 12.5px 500 muted ("3 sections", "Show")          | `Text variant="meta"` (12px) or an `XS` ghost button for Show                      | Platform                   |
| Button               | 36px, 14px padding, 8px radius                   | `Button` `LG` (36px from `md`), `rounded-platform-control` (4px)                   | Platform                   |
| Small button         | 28px, 10px padding, 12.5px                       | `Button` `XS` (28px from `md`, 44px below)                                         | Board                      |
| Text input           | 36px, 12px padding, 13.5px, 8px radius           | `TextInput` (its own heights), 4px radius                                          | Platform                   |
| Field label          | 12.5px 500 `brand-strong`, 6px below             | `FormField` label, 13px 600 `text`                                                 | Platform                   |
| Field help           | 12px muted, under the control                    | `FormField` hint, 12px muted, under the label above the control                    | Platform                   |
| Field error          | 12.5px `bad`; border `bad-line`                  | `FormField` error, 11.5px `bad`; border `bad-line`                                 | Platform                   |
| Table head cell      | 12px 500 muted, sentence case, `surface-2`       | `DataTableShell` head, 11px 700 uppercase                                          | Platform                   |
| Table cell           | 13.5px, 13px × 16px padding, `line-2` rule       | `DataTableShell.Cell`, 13.5px, 14px padding                                        | Platform                   |
| Table card           | 12px radius, scrolls sideways under 720px        | `DataTableShell`; `isStacked` on phones                                            | Platform                   |
| Filter pills         | 12px pills; selected black with white text       | `SegmentedControl` with counts; selected `selected-tint` + `selected-edge`         | Platform                   |
| Search               | "Search" label, 220px × 36px input               | The `TenantsSearch` pattern, moved to `shared/` (second consumer)                  | Platform                   |
| List row (sortable)  | 11px × 12px padding, 10px radius, 13.5px         | `rounded-platform-control`, `line` border, 13.5px                                  | Platform radius            |
| Grip                 | `⋮⋮`, 14px, faint                                | `Icon` grip glyph, `platform-faint` (decorative)                                   | Board                      |
| Open row             | 1px near-black frame, title 600                  | The accordion's open-row rule: `surface-head` title row, `SELECTED_STRIPE_CLASSES` | Platform                   |
| Add row              | dashed `control-line`, 44px min, 13.5px 500, "+" | Dashed `control-line`, `rounded-platform-control`, 44px, `ICONS.PLUS`              | Board with platform radius |
| Fixed row            | `surface-2` ground, muted text, Fixed pill       | Same, `StatusBadge` neutral                                                        | Board                      |
| Dialog               | 14px radius, 17px 600 title, 13.5px body         | `AlertDialogShell` (6px, 15px 650 title, 13px muted description)                   | Platform                   |
| Dialog buttons       | 44px, full width, stacked                        | `AlertDialogShell` actions: stacked full width below `md`, in a row from `md`      | Platform                   |
| Problem item         | `bad-weak` ground, 10px radius, link 600 `bad`   | `bad-weak` ground, `rounded-platform-control`, `TextLink` + message                | Board with platform radius |
| Save status          | 12.5px muted, "Draft saved 14:02"                | `Text variant="meta"` (12px muted); failed in `bad`                                | Platform                   |
| Phone row            | 52px min, 15px                                   | 52px min, `text-platform-15`                                                       | Board                      |
| Phone move button    | 44 × 44, "↑" "↓"                                 | `IconSoloButton` with `ICONS` arrows, 44 × 44                                      | Board                      |
| Phone input          | 44px, 16px                                       | The primitives' phone sizing                                                       | Same                       |
| Phone publish bar    | sticky, `surface`, `line` top, padding 12/16/16  | Same, `shadow-platform-unsaved`, two `LG` buttons sharing the width                | Board                      |
| Sidebar              | 232–248px, no icons                              | The existing sidebar: 264px, icons, its own labels                                 | Platform                   |

### Status

| Status    | When                                         | `StatusBadge` tone | Built by  |
| --------- | -------------------------------------------- | ------------------ | --------- |
| Draft     | A draft copy and no published copy           | `neutral`          | This epic |
| Published | A published copy and no draft copy           | `ok`               | This epic |
| Changed   | Both copies                                  | `warn`             | This epic |
| Scheduled | A published post whose publish date is ahead | `scheduled` (new)  | #8394     |
| Sample    | Starter content, by its id prefix            | `brand`            | #8394     |

The board's Scheduled pill uses `surface-head` and `brand-strong`, which no `StatusBadge` tone has, so the posts epic adds a `scheduled` tone.

## The list table

One view, `ContentListView` (`components/features/content-editor/content-list-view/`), serves every section. Board: `#artboard-Main`.

- **Header.** `PageHeader` with the section's title and one-line description, and the primary "New {type}" action. A section with several types (Reusable blocks) opens a menu of its kinds from "New". The language switcher the board shows here is epic #8395's.
- **Toolbar** (`DataTableShell.Toolbar`): a status filter (All, Published, Drafts, Changed) as a `SegmentedControl` whose labels carry their counts ("All 24"), and a search box over titles. Both live in the URL (`?status=`, `?search=`), so a filtered list can be linked and Back works.
- **Columns:** Title (a link to the editor, 500 weight), Status (`StatusBadge`), the section's own column where it has one (Kind for Reusable blocks), Languages, Updated, and an actions column whose label is visually hidden.
- **Languages** lists language names, never codes, joined with the locale's list format. For a document shared across languages it is the languages its title has a value in; for a document per language it is its own language and its translations'. The board's "EN · NL" is codes; the platform standard shows names.
- **Updated** shows "Today, 14:02" for today and the locale's short date otherwise, inside `<time dateTime>`.
- **Row actions:** a menu with Duplicate and Delete. The title link opens the document.
- **Footer** (`DataTableShell.Footer`): "Showing {from}–{to} of {total}" with `Pagination`, and a link "Trash ({count})".
- **States:** loading (`PageSkeleton` from the route's `loading.tsx`, and a `Skeleton` of five rows for the table), empty ("No topics yet." with the New action still in the header), empty after filtering ("No topics match "{search}"."), and stacked rows below `md` (`isStacked`).
- **Data.** One query lists a section's rows without reading whole documents: the id, type, language, the preview title path from each copy, which copies exist, `updated_at`, and the translation group for per-language types. Search and status filtering run over those rows in the platform; a tenant has few documents of one type.

## The editor page

Board: `#artboard-PageEditor` (header and card pattern), `#artboard-PagePhone`.

- **Header:** `PageHeader` with the document's title (its preview title, or "Untitled {type}"), its status badge, and actions: the save status, then a "More actions" menu (Delete), then Publish (primary). Preview, the language switcher and "Used on" belong to later epics.
- **Body:** one column of cards at the settings width (`max-w-3xl`). A document with groups (Content, Appearance) shows a `SegmentedControl` over its cards; a document without shows every card.
- **Phone (below `md`):** the header keeps title, badge and save status; the actions move into a sticky bar at the foot of the screen holding Publish (and, from #8393, Open preview), sharing the width. The bar sits above the safe area and the page leaves room for it.

## The form engine

`ContentDocumentForm` (`components/features/content-editor/content-document-form/`) turns a content type's description from `@shinefold/config/content-model` into fields.

### From description to form

| Description                       | Rendered as                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Fields with no fieldset           | One card titled by the type, fields in description order                                                                  |
| `fieldset`                        | Its own card titled by the fieldset; `isCollapsed` starts it folded with a Show toggle in `Card.Header` actions           |
| `group` (`CONTENT`, `APPEARANCE`) | A `SegmentedControl` above the cards; each card holds one group's fields                                                  |
| `OBJECT`, `NAMED`                 | A nested group of fields inside the card, under an `h3`                                                                   |
| `isHidden`                        | Evaluated on every change over `{ document, parent, value, context }`; a hidden field is not rendered and keeps its value |
| `isReadOnly`                      | The control's read-only look                                                                                              |
| `default`                         | Applied once, when the document is created                                                                                |
| `options` + `display`             | `DROPDOWN` → `Select`; `RADIO` → a radio group; `SEGMENTED` → `SegmentedControl`; `TILES` → option tiles                  |
| `LOCALIZED`                       | The site's default language's value; other languages are epic #8395's                                                     |
| A module or feature gate          | The control's `isLocked` with the plan's reason                                                                           |

Each field kind maps to one component through a registry, one file per kind in `content-document-form/field-kinds/`, so a field component's ticket changes only its own kind's file:

| Kind                         | Component                                                                                 |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| `STRING`                     | `TextInput` in `FormField`                                                                |
| `TEXT`                       | `Textarea` in `FormField`, `rows` from the description                                    |
| `NUMBER`                     | `TextInput` with `inputMode="decimal"` or `numeric`                                       |
| `BOOLEAN`                    | `Switch` in a `SettingRow`; the revealing switch where siblings read it                   |
| `URL`                        | `TextInput type="url"`                                                                    |
| `SLUG`                       | The address field                                                                         |
| `DATETIME`                   | The date and time field                                                                   |
| `REFERENCE`                  | The reference picker                                                                      |
| `ARRAY`                      | The sortable list (objects) or the many-reference picker (references)                     |
| `IMAGE`, `RICH_TEXT`, `CODE` | Locked, with the reason "You can edit this here soon." until #8392 and #8391 replace them |

### Copy

The model holds no copy. Every label, help line, option name and problem message comes from `apps/platform/src/i18n/messages/<locale>.json` under `contentModel`:

- `contentModel.<type>.title`, `contentModel.<type>.fields.<name>.label`, `.help` (fields sit under `fields` because a field may be named `title`; an inline object's fields nest as `….fields.<name>.fields.<name>`, and a named object type is keyed by its own name);
- `….fields.<name>.options.<VALUE>`, keyed by field because a description carries an option list, not the name of its const; currencies take the browser's names;
- `….fields.<name>.problems.<RULE_CODE>`, falling back to `contentModel.rules.<RULE_CODE>`.

The English comes from today's titles, descriptions and messages in `packages/studio`. This epic adds the entries for the types it makes editable and the objects they use, and `contentModel.rules.*` for every `CONTENT_RULE` code, in all five catalogues. Each later epic adds its own types' entries. A test walks every type reachable from an editable section and fails when one of its keys is missing in any catalogue.

### Validation in the form

The form runs `validateContentDocument(document, context)` from `@shinefold/config/content-model` after each change, and shows a field's problem under it once the field has been left or a publish has been tried. The context is `{ defaultLanguage, liveLanguages, entitledModulePacks, enabledCapabilities, canLinkPlatformPlans }`, built on the server from the tenant row and passed down. A warning shows under its field in `platform-warn` and never blocks.

## Field components

All live under `components/features/content-editor/fields/`, one folder each with its story, because the content editor is their only domain. Each composes `FormField` for label, hint, error and ids.

### Date and time

- Two native controls side by side, `<input type="date">` and `<input type="time">`, in `FormField`; the stored value is the ISO string of that local date and time.
- The hint names the time zone the times are in (the browser's, by name from `Intl`).
- Empty, filled, invalid (a date without a time is completed to 00:00; an impossible value is refused by the browser), read-only, locked.
- A "Clear" `XS` ghost button when the field is optional and filled.
- Phones: the two controls stack, each 44px high, using the phone's own pickers.
- Accessibility: one label for the pair through a `fieldset`/`legend`; each input named "Date" and "Time" in the catalogue.

### Reference picker, one and many

Board: `#artboard-PostEditor` (Author, Topic, Tags), `#artboard-SiteParts` ("Goes to").

- **One:** a combobox (Base UI `Combobox`) whose closed face shows the chosen document's title and its kind on the right ("Sign up · Page"). Typing filters the candidates; each option shows title, kind and status. "Clear" when optional.
- **Many:** chosen documents as removable chips (`platform-pill-neutral`, a "Remove {title}" button each) above an input "Add a {type}"; the same candidate list; chips keep their order and can be reordered with the sortable list when the field is ordered.
- **Candidates** come from a Server Action that lists the referenced types' rows for this tenant (the list query), applies the description's `REFERENCE_FILTER` code in the platform (a published post; a module the plan allows; one page per translation group; another page in the same language), and leaves out the document itself and documents in the trash. It loads when the popup first opens and shows the shared `Spinner` meanwhile.
- **States:** empty, chosen, no matches ("No {type} matches "{search}"."), loading, a reference whose document was deleted ("The {type} it pointed to was deleted", `platform-bad`, as the Navigation board's Fix row), read-only, locked.
- `canCreate` is not offered in this epic.
- Accessibility: the combobox role, `aria-activedescendant`, Escape closes, the chosen value announced; chips' remove buttons named per chip.

### Sortable list and repeater

Board: `#artboard-PageEditor` (Sections on this page), `#artboard-SiteParts` (Menu with "Under it", Brand line), `#artboard-PagePhone`.

- A list of rows; each shows a grip, its title (from the member's preview), a kind or summary on the right, and an `XS` "Edit" button that expands the member's form in place, pushing the rows below down. The open row's button reads "Close". "Remove" sits in the open form's foot.
- "+ Add {item}" as a dashed row at the end. An array with several member types opens a small menu of them.
- Nested members one level deep ("Under it"): a member whose type has its own array shows it inside its open form, indented with a 2px `platform-line` rule on the left, with its own add link "+ Add an item under {title}".
- A member in error carries `platform-bad-weak` ground and `platform-bad-line` border with its message on the right and a "Fix" button that opens it.
- **Reordering:**
  - Pointer: drag by the grip; a placeholder shows the drop position.
  - Keyboard: the grip is a button named "Reorder {title}"; Space or Enter picks the row up, Up and Down move it, Space or Enter drops it, Escape puts it back. A polite live region announces "Picked up {title}, position {n} of {total}", each move and the drop.
  - Phones (below `md`): no grip; each row has 44 × 44 "Move {title} up" and "Move {title} down" buttons; the first row's Up and the last row's Down are disabled. "×" closes an open row.
- New members get a `_key` when added. Removing asks nothing; the draft keeps history only until the next save.
- `min` and `max` rules: "Add" is locked with the reason at the maximum; below the minimum a problem shows on the list.
- Accessibility: the list is a `ul`; the expanded form is labelled by its row title; focus moves into the form on Edit and back to the row's button on Close.

### Option tiles

- The `TILES` display maps onto `SegmentedRadioGroup` with `layout` `TILES` and an option `glyph` (`components/shared/segmented-control/`); nothing new is built for the control itself.
- The pictures are a registry keyed by option const value, redrawn from the Studio's pictures (`alignment-picture.tsx`, `display-mode-picture.tsx`, `image-shape-picture.tsx`, `content-position-pictures.tsx`, `card-alignment-picture.tsx`, `appearance-pictures.tsx` under `packages/studio/src/schema-types/fields/`) in the glyph tokens the Look page and the module picker use: `platform-glyph-line-soft` (`#6b7484`, a strong bar), `platform-control-line-locked` (`#c5cad3`, a light bar), `platform-glyph-accent` (`#0d6466`), `platform-glyph-fill` (`#b3dad7`) and `platform-glyph-raised` with a `control-line-locked` stroke.
- States: picked, unpicked, locked by the plan (the option greyed, the reason as the tile's description), read-only.

### A switch that reveals fields

- A `BOOLEAN` that one or more siblings' `isHidden` reads renders as a `SettingRow` switch with those siblings grouped under it, indented, shown only while it is on.
- The switch carries `aria-expanded` and `aria-controls` naming the group. Turning it off hides the fields and keeps their values, as the Studio does.

### The address field

- A text input for the slug, a "Generate from {source}" `XS` button when the description names a `source`, and the full web address under it: the site's address, the path prefix for the description's `urlPreview` page kind, and the slug ("northwind.example/blog/pricing-explained"), in `Text variant="meta"`, `font-platform-mono`.
- Typing is normalised as the Studio's slugify does (lowercase, spaces to hyphens, unsafe characters dropped), through a new helper in `@shinefold/utils`.
- The prefix for a nested landing page comes from its ancestors, which the pages epic passes in; this epic covers single-level prefixes.
- States: empty (the preview shows the prefix only), filled, invalid (a problem from the validator), read-only, locked.

## Saving

Drafts save themselves. Publish is the explicit act. This is the exception to the settings pages' explicit save, because a draft is invisible to readers: saving it changes nothing anyone sees, so there is nothing to confirm, and a long document should never be lost to a closed tab. A settings page goes live on save, so it keeps the save bar.

| Moment                                   | What happens                                                                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| A change                                 | Status "Unsaved changes"; a save is scheduled 1 second after the last change                                                                |
| A field is left (blur)                   | The scheduled save runs now                                                                                                                 |
| A save is running                        | Status "Saving…"; further changes wait and go in the next save                                                                              |
| A save succeeds                          | Status "Draft saved {time}"; the badge becomes Draft or Changed                                                                             |
| A save fails                             | Status "Couldn't save" in `platform-bad` with "Retry"; it retries itself after 2, 5 and 15 seconds, then waits for Retry or the next change |
| The revision has moved                   | No save; the "changed elsewhere" dialog                                                                                                     |
| Leaving with a save scheduled or running | The save is flushed, then the page changes                                                                                                  |
| Leaving after a failed save              | The existing `LeavePageDialog` through `useUnsavedChangesGuard`                                                                             |
| Closing the tab with anything unsaved    | The browser's own leave prompt                                                                                                              |

- Each save sends the whole draft and the revision the editor last read; the database writes it only at that revision, raises the revision and returns it. Saving never touches the published copy, the site, or `content_version`.
- At most one save is in flight; a burst of typing produces one save per second at most.
- The save Server Action validates the draft's shape (its `_type` matches, its `_id` is the route's) but not its content rules; an invalid draft is a fine draft.
- The 1-second debounce is a tuned value: long enough that typing a word costs one write, short enough that a closed tab loses under a second of work.
- Copy: "Unsaved changes", "Saving…", "Draft saved {time}", "Couldn't save", "Retry".

## New and duplicate

- "New {type}" creates a draft with the type's defaults and a new id, saves it, and opens its editor. The list then shows it as "Untitled {type}" with status Draft, as the Posts board does.
- "Duplicate" creates a draft copy of the document's current content (draft if there is one, else published) with a new id; an address (slug) is cleared so the copy never collides. A singleton and a one-per-language page offer no Duplicate.

## Publishing

Board: `#artboard-ModulePicker` ("Fix 2 things before publishing").

1. Publish first flushes any pending save.
2. It runs `validateContentDocument` on the draft. The lookup rules join at publish with epic #8396.
3. With errors, the "Fix {count} things before publishing" dialog lists each problem as a link ("{card} · {field}") over its message ("Choose where the button goes."). A link closes the dialog, reveals its field (opens its card, row or group) and focuses it. "Back to editing" closes it.
4. Without errors, the button shows "Publishing…" and the Server Action re-validates on the server, then publishes at the revision it read. The database copies the draft to the published copy, clears the draft, sets `published_at`, replaces the published reference rows, raises the revision and raises the tenant's `content_version`, in one statement.
5. It then calls `POST /api/revalidate-content` on `apps/web` with `Authorization: Bearer <SITE_CONFIG_REVALIDATE_SECRET>` and the body `{ tenantId, operation, before, after }`: `operation` is `create` when there was no published copy before and `update` otherwise; `before` is the published copy before, or null; `after` is the new one. It is modelled on `revalidateSiteConfig` (`apps/platform/src/server/site-config/revalidate-site-config.ts`): a 5-second timeout, and a failure is logged, never shown, since the content is published and the next render after the cache expires shows it.
6. Success is `toast.success` "Published.", the badge becomes Published and the save status clears.

- Publish is a primary button that is always pressable while there is a draft; with nothing to publish (no draft) it is `isAriaDisabled` with the reason "Nothing to publish". The brief's "disabled with the list of problems" is drawn on the board as a dialog after pressing, which lets a person find out why.
- A stale revision at publish shows the "changed elsewhere" dialog.
- Audit events for publish, delete and restore are epic #8396's.

## Changed elsewhere

Board: `#artboard-ModulePicker` ("Mara saved this page a minute ago").

- A save or publish refused for a stale revision returns who saved last and when. The dialog reads "{name} saved this {type} {relative time}" with "Your edits are still here. Load their version to carry on from it, or keep yours as a copy."
- "Load their version" replaces the form with the stored document and its revision; the person's unsaved edits are dropped.
- "Keep mine as a copy" creates a new draft from the person's edits with a new id and a cleared address, and opens it; the original is left as the other person saved it.
- A singleton or one-per-language document offers only "Load their version", since a copy of it cannot exist.
- The name comes from a new nullable `updated_by` column on `content_documents` (a foreign key to `users`, set null on delete), written by every save. Without a name (a seeded or deleted user) the title reads "Someone saved this {type} {relative time}".
- Nothing polls: the state appears on the next save after someone else's.

## Trash

Board: `#artboard-SiteParts`.

- **Delete** (row menu, or the editor's More actions) opens a `ConfirmDialog`: "Delete "{title}"?" / "Readers stop seeing it now. You can restore it from Trash for 30 days." with Cancel and a danger Delete. A draft-only document reads "You can restore it from Trash for 30 days." alone.
- Deleting sets `deleted_at` and `deleted_by` and raises the revision. A document with a published copy also raises `content_version` and calls the revalidate endpoint with `operation: delete`, `before` the published copy and `after` null.
- **Trash** is a `DataTableShell` titled "Trash": Item (title, 500), Kind, Deleted ("By {name}, {relative time}"), Kept for ("{days} more days", in `platform-warn` at 3 days or fewer), and the actions. The note under the rows reads "Items are deleted for good after 30 days." and, for an Editor, "Only the owner can delete items for good."
- **Restore** clears `deleted_at` and `deleted_by`. A document with a published copy raises `content_version` and calls the endpoint with `operation: create`, `before` null and `after` the published copy. Toast "Restored."
- **Delete forever** (Owner and operators) is confirmed: "Delete "{title}" for good?" / "This can't be undone." It deletes the row; its reference rows go with it by cascade.
- **Empty trash** (Owner and operators), in the card header, is confirmed with the count: "Delete {count} items for good?" / "This can't be undone."
- **Expiry:** a daily cron in `apps/worker`, `/api/content-trash-sweep`, deletes every document across all tenants whose `deleted_at` is more than 30 days old, in one statement, and logs the count. A sweep that fails logs and retries the next day; nothing on the site depends on it.
- Media files in the trash need a `deleted_at` on `content_assets`, which the store does not have; they join the trash with the media epic.
- Refusing to delete a document that is still in use is epic #8396's.

## Accessibility

| Component         | Requirements                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List table        | Region named by the page title; column labels on every column, the actions one `sr-only`; `<time dateTime>`; filter as a toggle group with pressed state; search labelled |
| Editor header     | One `h1`; the save status in a polite live region; Publish keeps focus while pending                                                                                      |
| Form engine       | Card titles `h2`, nested objects `h3`; every control labelled by `FormField`; errors linked through `Field`; the group switcher announces its pressed option              |
| Date and time     | `fieldset` with `legend`; each input named                                                                                                                                |
| Reference picker  | Combobox pattern; Escape closes; chip remove buttons named per chip                                                                                                       |
| Sortable list     | Keyboard pick-up, move and drop with live announcements; Move up/down buttons named per row on phones                                                                     |
| Option tiles      | Radio group; arrows move; a locked tile stays focusable with its reason                                                                                                   |
| Revealing switch  | `aria-expanded` and `aria-controls`                                                                                                                                       |
| Address field     | The URL preview is the input's description                                                                                                                                |
| Dialogs           | `alertdialog` for publish problems, changed elsewhere and every confirmation; focus to the first action; Escape cancels; focus returns to the trigger                     |
| Phone publish bar | Buttons at least 44px; the bar never covers a focused field                                                                                                               |

## What stays out

- The language switcher, per-language editing and "not translated yet" (#8395).
- Rich text and its variants (#8391); images, media and focal points (#8392).
- The page tree, page editor, module picker, preview frame, templates, Navigation, Footer and Redirects (#8393).
- The post editor, publish date and Scheduled, summaries and sending (#8394).
- Lookup rules at publish, delete refused while in use, the Editor role's limits, audit events, sample content and the content ceiling (#8396).
- Version history, simultaneous editing and presence, search across all content (not in the first release).

## Unpublish and discard changes

Both live in the editor's More actions menu and are confirmed first.

| Action          | Offered when                      | What it does                                                                                                    | Site told        |
| --------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------- |
| Unpublish       | The document has a published copy | Removes the published copy. The draft is kept where one exists; otherwise what was published becomes the draft. | Yes, as a delete |
| Discard changes | The document is Changed           | Removes the draft, leaving what readers see                                                                     | No               |

- Both run at the revision the editor read, so a document someone else saved first opens "changed elsewhere" instead.
- Neither is offered for a document type the content model marks as locked, such as the cookie statement.
- A Draft document offers neither: there is nothing published to remove or return to, and Delete covers it.
- Who may unpublish a page is epic #8396's; until it lands an Editor may.
