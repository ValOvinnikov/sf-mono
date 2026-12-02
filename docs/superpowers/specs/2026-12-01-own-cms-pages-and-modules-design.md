# Own CMS: pages, modules and templates design

The design behind epic #8393, "an owner builds a page from modules". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the editor it builds on is `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`; the store, read path and content model it reads and writes are their own design pages beside it.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from nine of its boards: `#artboard-Pages`, `#artboard-SectionBuilder` (the Guide builder), `#artboard-SectionNav` (a guide in "New page", in Pages and in the page editor), `#artboard-PageEditor`, `#artboard-ModulePicker`, `#artboard-Modules`, `#artboard-Templates`, `#artboard-SiteParts` (Navigation and Redirects) and `#artboard-PagePhone`. The Footer has no board; it is built from the Navigation board's repeater pattern, as the board's own note says.

## What this epic delivers

- **Pages**: a tree of the site's pages, with sub-pages reordered and moved by drag, keyboard or Move up and down.
- **The Guide builder**: a set of pages with a sidebar is built as that sidebar, with the chosen page previewed beside it and one Publish for every changed page.
- **The page editor**: the template's sections fixed above the page's own sortable sections, each opening in place; page details; search and sharing; a preview of the real site reading the draft.
- **The module picker**: a glyph for each of the 24 module types grouped by kind, plan and feature locks, and the library.
- **Modules**: the library grouped by kind, with where each module is used.
- **Templates**: one per kind of page, edited only here.
- **Publish across documents**: publishing a page publishes the modules changed on it, names the other pages a shared module changes, and offers a copy for this page.
- **Navigation, Footer and Redirects.**

The epic is done when an owner of a Postgres site can add a module to a page, publish, and see it on the site, which its flow spec proves.

## The page model

### What exists today

There are 13 page types. Seven exist once per language (`page_home`, `page_postIndex`, `page_topicIndex`, `page_tagIndex`, `page_privacyIndex`, `page_legalIndex`, `page_cookieStatement`); six can be many (`page_landing`, `page_post`, `page_topic`, `page_tag`, `page_privacyDocument`, `page_legalDocument`). The list is `packages/studio/src/translated-document-types.ts`.

Nine template types hold a `hero` and an ordered `modules` list of module references: `template_home`, `template_landing`, `template_postIndex`, `template_topicIndex`, `template_tagIndex`, `template_topic`, `template_tag`, `template_privacyIndex`, `template_legalIndex`. A page refers to one through `template`.

- Only `page_post` carries its own `modules` (related posts, latest posts, topics and tags). Every other page shows its heading and then its template's hero and modules, nothing of its own (`packages/service/src/features/pages/home/adaptor/query.ts` reads `template->hero` and `template->modules[]`).
- There is no `template_post`.
- The starter content gives every landing page its own `template_landing` (`packages/config/src/starter-content/starter-content-page.ts`, `starter-section-pages.ts`), so a landing "template" is in practice the page's own sections.
- Landing pages nest through `parent` and order among siblings by `orderRank`, a hidden string the Studio's orderable list writes; the site sorts a parent's pages by it (`packages/service/src/shared/expressions/landing-page/landing-page-section.ts`). The starter content sets none.

### What the owner decided

Modules are a library: a module is written and translated once and added to any page. A template is the repeated set of modules for a kind of page, and every kind of page has one, blog posts included. A page shows its template's sections and then its own. A module edited from a page changes everywhere it is used; a template's modules are edited only from the template.

The model above cannot hold that: most pages have nowhere to keep their own sections, and posts have no template. So this epic changes the model, for a Postgres site only:

| Change                                                                                                                                                            | Where                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| The nine page types that have a `template` gain `modules`, an ordered list of module references accepting the same types as their template's `modules`            | content-model descriptions        |
| A new `template_post` with an optional `hero` (the three hero types) and `modules` (the types a post's own `modules` accepts, plus call to action and newsletter) | content-model descriptions        |
| `page_post` gains `template`, a reference to `template_post`                                                                                                      | content-model descriptions        |
| A page renders: heading, template hero, template modules, then its own modules. A post renders: its article, template modules, then its own modules               | `@shinefold/service` page queries |
| A new Postgres site starts with one template document per kind and pages holding their own sections; landing pages get an `orderRank`                             | starter content                   |

- The Sanity schema does not change; it is frozen. A Sanity site's documents have no own `modules` and no `template_post`, so its queries return what they return today.
- The model change lands after the content types switch to the model (#8377), so the generated types are no longer bound to be identical to the Sanity baseline.
- The starter content change lands after every environment creates new sites on Postgres (#8384), so no Sanity site is created from it.
- The growth layer's home sections follow the home sections onto each home page on a Postgres site; on a Sanity site they stay in the Home template.
- A site whose content predates this (several templates of one kind) keeps working: the Templates section lets a person choose among a kind's templates, and a page keeps the template it refers to.

### What one template per kind means in the editor

| Template tab | Type                    | Used by                         |
| ------------ | ----------------------- | ------------------------------- |
| Home         | `template_home`         | the home page in every language |
| Blog post    | `template_post`         | every post                      |
| Blog index   | `template_postIndex`    | the blog index                  |
| Topic        | `template_topic`        | every topic page                |
| Topics index | `template_topicIndex`   | the topics index                |
| Tag          | `template_tag`          | every tag page                  |
| Tags index   | `template_tagIndex`     | the tags index                  |
| Page         | `template_landing`      | every page the owner added      |
| Privacy      | `template_privacyIndex` | the privacy index               |
| Legal        | `template_legalIndex`   | the legal index                 |

A new page or post refers to its kind's template; when a kind has several, the one most documents of the kind use. The foundation's create action sets it, so every way of creating a page or post (New page, New post, Get started, Duplicate keeps the original's) gets it. The page editor has no template picker.

## Routes and sidebar

| Route                                              | Shows                                          |
| -------------------------------------------------- | ---------------------------------------------- |
| `/dashboard/content/pages`                         | The page tree                                  |
| `/dashboard/content/pages/<documentId>`            | The page editor                                |
| `/dashboard/content/pages/guides/<documentId>`     | The Guide builder, for a guide's top page      |
| `/dashboard/content/modules`                       | The Modules library                            |
| `/dashboard/content/modules/<documentId>`          | The module editor                              |
| `/dashboard/content/templates`                     | The first template tab                         |
| `/dashboard/content/templates/<documentId>`        | One template, its tab selected                 |
| `/dashboard/content/navigation`                    | The `settings_navigation` editor (a singleton) |
| `/dashboard/content/footer`                        | The `settings_footer` editor (a singleton)     |
| `/dashboard/content/redirects` and `/<documentId>` | The Redirects list and one redirect            |
| `/tenants/{tenantId}/content/…`                    | The same for an operator                       |

Each section is a row in the foundation's section map (`apps/platform/src/constants/content-editor.ts`). The sidebar's Content section adds Pages, Modules, Templates and Navigation into the order the foundation fixes (Pages, Posts, Modules, Templates, Media, Navigation, More); the More page adds Footer and Redirects in its order (Topics, Tags, People, Reusable blocks, Links, Footer, Redirects, Site details, Trash). Each appears with the ticket that builds its section.

The topbar breadcrumb names the path: Overview / Pages / Home; Overview / Templates / Blog post; Overview / More / Redirects.

## Who sees what

| Viewer          | This epic                            | Once #8396 lands                                                                                                                                                                       |
| --------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Owner, operator | Everything                           | Everything                                                                                                                                                                             |
| Editor          | Everything, as the foundation allows | Pages and Modules as now, but no Delete or Unpublish of a page; Templates, Navigation, Footer and Redirects shown without their controls ("Owners only", as the Templates board notes) |
| Reader          | 404                                  | 404                                                                                                                                                                                    |

The limits are #8396's, as the foundation's are; this epic builds every action behind `requireContentEditor`.

## The page tree

Board: `#artboard-Pages`.

- **Header:** the content lists' header (so the language switcher every content list carries shows here), "Pages", "Your site's fixed pages, and the pages you add.", and a primary "New page" that opens a menu of the kinds that can be many: Page, Guide, Topic page, Tag page, Privacy document, Legal document. Choosing one creates a draft of that kind with its template and opens its editor. Posts are created in Posts.
- **Three cards:**
  - "Your site": Home, Blog (the blog index), Topics (the topics index, "{count} topic pages"), Tags (the tags index, "{count} tag pages"). Topics and Tags expand to their pages.
  - "Pages you added": the landing pages as a tree, sub-pages nested under their parent, a "+ Add a sub-page" row at the end of an open parent's children. A guide is one row that does not expand: a neutral "Guide" badge, "{count} pages" and "Open guide".
  - "Legal": Privacy ("{count} documents"), Legal ("{count} documents"), and the cookie statement, marked Locked with "kept up to date for you".
- **A row:** the grip (pages you added only), an expand toggle where the page has children, the title (a link to its editor), the address in `font-platform-mono` with the count beside it where it has one, the languages, and the status badge. A one-per-language page has no row menu; a page you added and a topic, tag, privacy or legal page has a row menu with Duplicate and Delete (the foundation's).
- **The note** under the cards: "Home, Blog, Topics, Tags and the legal pages exist once per language and can't be added or deleted. Drag a page you added to reorder it or move it under another."
- **Rows show the default language's page** with its translations' languages in the foundation's Languages cell; following the switcher's chosen language is #8395's.

### Reordering and moving

| Action                                       | What it writes                                                                                                            | Goes live                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Reorder among siblings                       | `orderRank` on both copies of every sibling whose position changed, as the Studio's orderable list does, in one statement | At once: the content version rises and the site is told |
| Move under another page, or to the top level | The moved page's draft `parent`                                                                                           | On Publish, like any edit; #8396 writes the redirects   |

- Drag by the grip; a placeholder shows the drop position, and a row hovered as a new parent reads "Moving here". A drop onto the page itself, one of its descendants, a page in another language, or a place deeper than `LANDING_PAGE_MAX_DEPTH` is refused before it happens: the placeholder does not appear there.
- Keyboard: the grip is a button "Reorder {title}"; Space or Enter picks the row up, Up and Down move it among siblings, Right moves it under the row above, Left moves it out one level, Space or Enter drops, Escape puts it back; a polite live region announces each step.
- Phones: no grip; "Move {title} up" and "Move {title} down" buttons reorder among siblings; moving under another page is done from the page's Page details (its Parent field).
- Ranks are fixed-width strings that sort in order; siblings with no rank (starter content made before this epic) get one the first time any sibling moves.

## The Guide builder

Boards: `#artboard-SectionBuilder`, `#artboard-SectionNav`.

A **guide** is a landing page with `sectionNavigation` on, together with the pages under it; its second-level pages are its **chapters**. "Section" keeps one meaning in the editor: a part of a page ("Sections on this page", "Add section"). Nothing new is stored: a guide is the same landing pages, `parent`, `orderRank` and five section-navigation fields the site reads today.

- **Where a guide shows:** "New page" offers Guide, which creates the top page with `sectionNavigation` on and opens the builder; Pages lists a guide as one row; a page inside a guide shows a small "Guide" card in its editor, "This page is part of {guide}." with "Open guide".
- **Header:** the guide's title with a "Guide" badge and its status, the language switcher, and "Publish {count} changes".
- **Left, the "Sidebar" card:** the sidebar as readers get it. "Sidebar title" (`sectionNavigationTitle`), then each chapter with its pages, "Add a page to {title}" under each chapter and "Add a chapter" at the end. An add row opens an input in place: Enter creates a landing page draft under that parent and keeps the input open; pasting several lines creates one draft per line, up to 50. Pages reorder within a chapter and chapters within the guide; a page dragged to another chapter moves there. A page cannot be dropped under a page, so a guide is never deeper than chapter and page.
- **Right, the preview:** the chosen page on the real site reading the draft, with "Edit page" opening its page editor.
- **Right, "What readers get":** three switches, each showing in the preview as it is switched.

| Control                        | Field                                      | Set on          |
| ------------------------------ | ------------------------------------------ | --------------- |
| Sidebar title                  | `sectionNavigationTitle`                   | The top page    |
| Previous and next links        | `showPreviousNextLinks`                    | The top page    |
| List pages under their chapter | `showSubPagesInNavigation`                 | The top page    |
| Full width for {title}         | `showSectionNavigation`, on when it is off | The chosen page |

- **Languages:** the sidebar title is per language. The three switches follow the default language's page: on another language they show its values, locked, with "Set on the {language} page.", and saving on the default language writes the same value to each translation's draft, which keeps the content rule `SETTING_MATCHES_DEFAULT_LANGUAGE` true.
- **Saving and publishing:** each change autosaves the draft of the page it belongs to. A reorder goes live at once and a move on Publish, as in the page tree. "Publish {count} changes" publishes every changed page of the guide; a page that fails its rules is listed and the others are published.

## The page editor

Boards: `#artboard-PageEditor`, `#artboard-PagePhone`.

### Layout

- **Header:** the foundation's editor header (title, status, save status, More actions, Publish), plus "Open preview" as a secondary button from `lg` down, where the preview is a tab.
- **Two columns from `lg`:** the form at the left, the preview at the right, the preview sticky as the form scrolls. Below `lg`, `ViewTabs` "Edit" and "Preview" render one at a time; the phone publish bar holds "Open preview" and "Publish".
- **Cards, in order:**
  1. "From the template", with "Edit template: {template title}" in its header linking to the template: a fixed row for the hero ("Hero · {module type}") and one per template module, each on `platform-surface-2` with muted text and a neutral "Fixed" badge, and the line "Shared by every page that uses this template." A fixed module with unpublished changes adds "Changed in the template". A page with no template, or a template with nothing in it, shows "This page's template adds nothing yet."
  2. "Sections on this page" with "{count} sections" in its header: the page's own `modules` as the foundation's sortable list, each row showing the module's title and on the right either its kind or a `platform-brand-weak` pill "Used on {count} pages" when other pages use it; "+ Add section" opens the picker.
  3. "Page details", folded with Show: title, address (the foundation's address field with the full prefix, ancestors included for a nested page), parent (landing pages; the foundation's reference picker), heading block and content alignment. A landing page's five section-navigation settings are in none of the cards; the Guide builder edits them.
  4. "Search and sharing", folded with Show: the `seo` object.
- **A section opened in place:** the row's Edit opens the module's own form inside the row (the open-row rule), with its Content and Appearance groups as a `SegmentedControl`. It edits the module document, not the page: it saves the module's draft on its own, and every page that uses it shows the change once it is published. "Remove from page" in the open form's foot takes the section off this page and leaves the module in the library.
- **A module outside the plan** already on the page shows its row in `platform-warn` with the plan's reason, from the `MODULES_ENTITLED` rule; readers do not see it.
- **Save status:** the header's one status covers every document the page edits (the page and each opened module): "Saving…" while any is saving, "Couldn't save" while any failed, "Draft saved {time}" when all are saved. "Changed elsewhere" for a module names the module: "Mara saved this section a minute ago".

### Which documents a page edits

| Document                            | Edited here   | Saved         | Published with the page  |
| ----------------------------------- | ------------- | ------------- | ------------------------ |
| The page                            | Yes           | Its own draft | Yes                      |
| A module in "Sections on this page" | Yes, in place | Its own draft | Yes, when it has a draft |
| A module created from the picker    | Yes           | A new draft   | Yes                      |
| The template                        | No; linked    | —             | No                       |
| A module of the template            | No; fixed     | —             | No                       |

## The module picker

Board: `#artboard-ModulePicker` ("Add a section").

- A dialog titled "Add a section" with Close, at the shared `Dialog`'s wide size from `md` up (the size the media picker adds, #8392) and a bottom sheet below it. Two tabs: "New module" and "From the library · {count}".
- **New module:** tiles grouped by kind in the content model's order (Heroes, Explainers, Proof, Conversion, Posts), each with the type's glyph above its name. Only the types the field accepts appear: a page's sections never offer heroes; a template's Hero slot offers only heroes.
- **Locks:**
  - A type outside the plan: the tile greyed, the plan's `GrowthBadge` (or "Starter" for the contact form) beside its name, the reason as its description, and one "See what Growth adds" link at the foot of the tab to the plan page.
  - A type needing a feature that is off: "Turn on {feature} in Features", linking to the Features page. Newsletter and contact form today (`CAPABILITY_BY_MODULE_TYPE`).
  - A locked tile stays focusable and cannot be chosen.
- **Choosing and adding:** a tile is picked like a radio; the footer reads "Cancel" and "Add {type}". Adding a new module creates its draft with the type's defaults and a title "{type} for {page title}", adds a reference to it at the end of the list, and opens it in place.
- **From the library:** a search box and a list of the tenant's modules of the accepted types, each row with its glyph, title, kind, the Languages cell and "Used on {count} pages" (or "Not used"); the trash and modules already on this list are left out. Adding adds a reference; nothing is copied.
- **Phones:** a bottom sheet; tiles two to a row; the footer buttons stack.

### Glyphs

One glyph per module type, drawn in the Look page's glyph tokens (`platform-glyph-line-soft`, `platform-control-line-locked`, `platform-glyph-accent`, `platform-glyph-fill`, `platform-glyph-raised`), as SVG assets in `apps/platform/src/assets/module-glyphs/` behind a registry keyed by `TModuleType`, the pattern of `look-option-glyph-registry.ts`. The option tiles ticket (#8422) draws pictures for choice fields, not these. The glyph also shows in the library list and the Modules table.

## Publishing across documents

Board: `#artboard-ModulePicker` ("This also changes 2 other pages").

### What Publish covers

Publish on a page publishes, at the revisions the editor read and in one statement:

- the page, when it has a draft;
- each module referenced by the page's own sections (its draft, else its published copy) that has a draft, including new ones.

It never publishes the template or the template's modules: those are published from Templates. Publish is pressable while any of these documents has a draft. The same rule serves a template (the template and its changed modules), Navigation and Footer (the settings document and the links changed on it).

### The order of a publish

1. Flush every pending save.
2. Validate each document in the set with `validateContentDocument`. Problems from every document go in the foundation's "Fix {count} things before publishing" dialog, each named "{section title} · {field}" so the link opens that section in place.
3. Work out the other pages each changed module reaches (below). If none, publish.
4. Otherwise show "This also changes {count} other pages": for each shared changed module, its title, "Publishing updates it everywhere.", and its other pages as rows with "View" (the page's editor, in a new tab). Actions: "Publish everywhere" (primary), "Make a copy for this page", "Cancel".
5. Publish the set in one statement; the content version rises once; the site is told once per published document, through the foundation's revalidate call. A module's call purges every page that shows it (`module:<id>` tags).

### The other pages a module reaches

From the references table (#8345), over published copies only, since only those change what readers see:

- pages whose published copy refers to the module directly;
- pages whose published copy refers to a template whose published copy refers to the module;
- leaving out the page being published, its translations (a module is translated once, with the page), documents in the trash, and the `translation.metadata` documents that link a page's language versions.

A page counts once with its translations and is shown by its default-language title. The same lookup, over draft-or-published copies, gives "Used on" everywhere in the editor; it counts templates as well, shown as "Template: {title}". Its direct referrers are also what the refusal to delete a document still in use (#8396) reads.

### Make a copy for this page

For each shared module the page changed:

1. A new module is created whose draft is the module's current draft, titled "{title} (copy)".
2. This page's draft points that section at the new module, keeping the row's place.
3. The original module is left as it is, its draft included: it stays Changed in the library, where its unpublished edits can be published or discarded (#8428).

Steps 1 and 2 are one statement at the page's revision. Then the publish runs with the copies in place of the originals, and finds no other pages.

## The preview

Boards: `#artboard-PageEditor` (Preview · draft), `#artboard-Templates`, `#artboard-PagePhone`.

The preview is the real site in a frame, reading the draft. `apps/platform` may not import the read layer, so a frame is the only preview that cannot drift.

### What exists

| Piece                                                       | Where                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A signed, short-lived preview token for one tenant and path | `@shinefold/utils/preview-token`; signed in `apps/platform/src/server/draft-preview/resolve-draft-preview.ts` with `PREVIEW_LINK_SECRET`, five minutes                                                                                                  |
| The draft address of a document                             | `POST /api/internal/pages/<id>/path` on `WEB_APP_URL`, from `getDraftPagePath`, today for `page_post` and `page_landing` only                                                                                                                           |
| Draft renders                                               | `apps/web/src/app/[tenant]/[locale]/~preview/`, today `[...slug]` (landing) and `blog/[slug]` (post)                                                                                                                                                    |
| Framing                                                     | the site answers a verified preview request with `frame-ancestors` set to `PLATFORM_APP_URL`'s origin (`apply-preview-response-headers.ts`); the platform's preview routes allow `frame-src https:` (`DRAFT_PREVIEW_ROUTE_SOURCES` in `next.config.ts`) |
| A frame with device widths and a reload                     | `DraftPreviewFrame` on `PreviewFrame`, `DeviceFrame`, `usePreviewDeviceGroup`; light and dark through `PreviewModeGroup` and `usePreviewColorScheme`                                                                                                    |
| Draft reads for a Postgres site                             | #8354 overlays the draft copies; every document's draft, so a page's draft modules and its template's draft show                                                                                                                                        |

### What a frame in the editor needs that a new tab does not

| Need                                           | How                                                                                                                                                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A draft address for every page kind            | `getDraftPagePath` covers all 13 page types; `~preview` routes for home, the indexes, topic and tag pages, privacy and legal documents and the cookie statement                                        |
| The editor routes may frame the site           | `DRAFT_PREVIEW_ROUTE_SOURCES` gains the page, module and template editor routes, dashboard and operator                                                                                                |
| Refresh after an automatic save                | After a save succeeds, the editor asks for a freshly signed address and posts it to the frame; the frame moves to it without reloading the document or losing its scroll. At most once every 2 seconds |
| Light and dark                                 | The frame is told the colour mode; a site whose Look fixes one mode offers only that one                                                                                                               |
| Outline the module being edited                | Draft renders mark each module's wrapper with its document id; the frame outlines the one the editor names in `platform-highlight` (its colour is passed with the message) and scrolls it into view    |
| Dim a page's own content in a template preview | The frame dims everything but the modules it is told to keep                                                                                                                                           |
| Device widths                                  | Desktop and Phone, from `PREVIEW_DEVICE`                                                                                                                                                               |

The editor and the frame talk with `postMessage`. The frame accepts messages only from `PLATFORM_APP_URL`'s origin and only in a draft render; the editor sends them only to the site's origin. The message names and their fields are one key/value const in `@shinefold/config`, since both apps read it: refresh (a same-origin address with its token), focus (module ids, and whether to outline them or dim the rest), colour mode (a `COLOR_MODE` value). The frame says when it has loaded, so the editor re-sends focus and colour mode after each refresh.

### What the preview shows where

| Editor             | Previews                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| A page             | That page                                                                                                |
| A module           | A page it is used on, chosen from a select of its "Used on" pages; "Not used on any page yet." when none |
| A template         | A page of that kind, chosen from a select ("Preview · a sample post"); the page's own content dimmed     |
| Navigation, Footer | The home page                                                                                            |

The note under the frame: "The real site, reading your draft. Readers see it after you publish."

### What stays out

- Live typing before a save: the frame shows the last saved draft.
- Clicking a module in the frame to open it.
- The language switcher (#8395). A page in another language previews at its own language's address.
- The post editor's preview (#8394).
- Previewing a draft on a Sanity site in the editor: its pages have no editor here.

## Modules

Board: `#artboard-Modules`.

- **Header:** "Modules", "Write a section once, translate it once, and add it to any page.", and "New module", which opens the picker's New tab without the library and then the new module's editor.
- **Toolbar:** a `SegmentedControl` filter with counts: All, On several pages, On one page, Not used; the search box.
- **Table** (`DataTableShell`), rows grouped under a heading row per kind (Heroes, Explainers, Proof, Conversion, Posts): Name (the glyph and the title, a link), Type, Used on ("Template: Home", or "{count} pages" over the first three titles, or "Not used"), Languages, Status. Languages is the foundation's Languages cell; marking a language with missing values is #8395's, in that one cell. A type outside the plan shows its `GrowthBadge` beside the type. Row menu: Duplicate, Delete.
- **The module editor:** the foundation's editor for the module, with a "Used on" card listing its pages and templates as links, and the preview beside it. Publishing a module that is live on any page shows "This changes {count} pages" with the list, "Publish everywhere" and "Cancel"; there is no copy, because there is no "this page".
- Stacked rows on phones; empty "No modules yet."; empty after filtering.

### The four repeater modules

The foundation's sortable list renders every array of objects. Four arrays carry enough per row that the row summary is designed, not the member's preview title:

| Module    | Array   | Row shows                                                                                                                 | Open form                                                                                                                                                                                 |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pricing   | `tiers` | The tier name, its first price ("€12 / month", "From €9 / month"), and a "Highlighted" pill when it has a highlight label | Name, description, linked plan and interval, prices (a nested list: period, amount, compare-at, "starting at"), price label, features (a nested list), buttons, highlight label, footnote |
| Timeline  | `items` | The marker and heading ("2019 · Founded")                                                                                 | Marker, heading, body                                                                                                                                                                     |
| Stats     | `stats` | The value and label ("98% · Uptime")                                                                                      | Value, label, description                                                                                                                                                                 |
| Logo wall | `logos` | The logo's thumbnail and name                                                                                             | The logo image and its name and link                                                                                                                                                      |

- Pricing's rules show on their rows: one highlighted tier at most, compare-at above amount, unique periods, a linked tier's interval, a price label where needed.
- A body in paragraph text and a logo image stay locked until rich text (#8391) and media (#8392) land, as the foundation's other fields do.

## Templates

Board: `#artboard-Templates`.

- **Header:** the foundation's editor header (with the language switcher it carries), "Templates", "The sections every page of one kind shares. Change them here and every such page follows.", the save status and Publish.
- **Tabs:** one per kind the site has a template for, in the order of the table above, as links to each template's route. A kind with several templates shows a select of them above the cards, each with its "Used by".
- **Cards:**
  - The kind's title and "Used by {count} {kind plural}", and one line saying where the template's sections sit: "Each post's own title and body always come first. These sections follow them on every post." for posts; "These sections come before each page's own sections." elsewhere.
  - "Hero": the chosen hero as a row that opens in place, or "No hero on {kind plural} · Choose one", which opens the picker with only heroes.
  - "Sections on every {kind}" with "{count} sections": the same sortable sections list and picker as a page.
- **Preview:** "Preview · a sample {kind}" with a select of pages of the kind; the page's own content dimmed; the note "The post's own content is dimmed. The template adds what follows it."
- Publish covers the template and its changed modules, with the same warning when one of those modules is used outside this template.

## Navigation and Footer

Board: `#artboard-SiteParts` (Navigation). The Footer has no board.

### Navigation

- **Header:** the foundation's editor header titled "Menu" (the board's title for the Navigation editor), the save status, Publish.
- **"Menu" card:** the sortable list of `items`. A row shows the item's label and, on the right, where it goes ("Page · Blog", "Web address ↗") or "{count} items under it". An item opens in place to "Label" and "Goes to" and, under "Under it", its sub-items as a nested sortable list with "+ Add an item under {label}". "+ Add a menu item" at the end.
- **A menu item is a saved link.** The item's form is the referenced `link` document's own fields (label, internal page or web address), edited in place and saved to that link, the way a section edits its module. Adding an item creates a new link. Publish publishes the navigation document and the links changed on it, with the shared-change warning when a link is also used elsewhere (a button, the footer, a person's profile).
- **Both member types are one "menu item".** New items are `linkRefWithSubItems`; an existing `linkRef` that gains a sub-item becomes one, keeping its `_key`.
- **A broken link:** an item whose link points at a deleted or trashed page shows "The page it pointed to was deleted" in `platform-bad` on `platform-bad-weak` with "Fix", which opens it.
- **"Brand line" card:** the tagline items as a sortable list with "+ Add a line" and the note "Shown beside your logo, one at a time.", then its separator.
- **"Header" card:** the header action (a link, picked or created in place) and "Show the language switcher".

### Footer

The Footer editor is the form engine over `settings_footer` with the same pieces: link groups (a sortable list, each group's heading and its links nested), social profiles (platform and link), small print (links and the cookie-settings item, as a list with two member kinds), about, address, copyright name, and the "Show the language switcher" and "Show the RSS feed link" switches. Links are edited in place as in Navigation, and Publish works the same way.

## Redirects

Board: `#artboard-SiteParts` (Redirects).

- **The list:** the foundation's list table with its own columns: From (`font-platform-mono`), To (`font-platform-mono`), Kind ("Permanent" or "Temporary"), Added, and the row actions. "Added" reads an "Automatic" badge with "when the page moved, {date}" for an automatic redirect and "By {name}, {date}" otherwise (the last person to save it, and the day it was created). Header: "Redirects" and "New redirect".
- **An automatic redirect** (`isAutomatic`) opens with its fields read-only under the notice "Made when a published page moved, so old links keep working. It can't be edited.", with no Publish or Duplicate; Delete stays in its More actions, so an owner can remove one no longer wanted. Its row reads "Read-only" in place of a menu.
- **A manual redirect** is the form engine over `redirect`: language, from, to, include sub-pages, kind, notes.
- **Refusals:** a redirect that would chain or loop ("This would send /pricing-old to /pricing and back again. Change one of them.") is a lookup rule (#8376) that publish runs once #8396 wires the lookup rules in; this epic adds no rule of its own.
- **The line with #8396:** moving a published landing page writes its automatic redirects in the same statement as the publish; that is #8396's. This epic shows every redirect and lets an owner write manual ones.

## Element inventory

The boards set layout, elements, states and copy. Sizes, radii, type and colours come from the foundation's inventory and `platform-ui-practices`, which win wherever a board differs. Only what this epic adds beyond the foundation is listed.

| Element                     | Board                                                        | Built as                                                                                                                   |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Tree row                    | 13.5px, grip, toggle, title, mono address, languages, status | `DataTableShell`-like row inside `Card`, the foundation's sortable row; address `Text variant="meta"` `font-platform-mono` |
| Tree nesting                | Children indented under the parent with a rule               | 2px `platform-line` left rule, one indent step per level                                                                   |
| "Moving here"               | Muted text on the hovered parent during a drag               | `Text variant="meta"` in `platform-muted`                                                                                  |
| Locked row                  | "▣" and a Locked badge                                       | `ICONS.LOCK` and `StatusBadge` neutral "Locked"                                                                            |
| Fixed row                   | `surface-2` ground, Fixed pill                               | As the foundation's fixed row                                                                                              |
| "Used on N pages" pill      | `brand-weak`                                                 | `StatusBadge` `brand` tone                                                                                                 |
| "Edit template" link        | Card head right text                                         | `TextLink` in `Card.Header` actions                                                                                        |
| Preview pane                | Card with Desktop, Phone, Dark controls                      | `PreviewFrame` with `IconToolbar` holding `usePreviewDeviceGroup` and `PreviewModeGroup`; `DeviceFrame`                    |
| Preview outline             | Yellow frame around the module                               | `platform-highlight`, drawn by the site in the frame                                                                       |
| Edit/Preview tabs           | Two tabs on phones                                           | `ViewTabs` with `useViewTabs()` below `lg`                                                                                 |
| Module picker               | Wide dialog, tiles in a grid                                 | Shared `Dialog` at the wide size #8392 adds; `SegmentedRadioGroup` `TILES` for the tiles                                   |
| Module glyph                | Line drawing per type                                        | SVG asset, `ICON_SIZE.XXL` in a tile, `ICON_SIZE.LG` in a list row                                                         |
| Plan lock                   | "Growth" beside the name                                     | `GrowthBadge`; `LockedReason` for the reason; `UpgradeLinkButton` for "See what Growth adds"                               |
| Feature lock                | "Turn on Newsletter in Features"                             | `TextLink` to the Features page                                                                                            |
| Shared-change dialog        | List of pages with View                                      | `AlertDialogShell`, rows with `TextLink` "View" (`NewTabHint`)                                                             |
| Kind heading row in Modules | Uppercase group title over rows                              | A full-width heading row in `DataTableShell`, `Text variant="meta"`                                                        |
| Template tabs               | Ten text tabs                                                | `ViewTabs` used as links, or the shared tab pattern the Look page uses                                                     |
| Broken menu item            | `bad-weak` row with Fix                                      | The foundation's member-in-error rule                                                                                      |
| Automatic redirect          | "Read-only" text in actions                                  | `Text variant="meta"`; the notice an `Alert` of type info                                                                  |

## States

| Screen      | States                                                                                                                                                                                                                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages       | loading; Topics or Tags expanded and collapsed; a parent expanded with "Add a sub-page"; a guide as one row; a drag in progress with "Moving here"; a refused drop; Locked cookie statement; stacked rows on phones                                                                                                                     |
| Page editor | the foundation's save and publish states across several documents; a section open; a section in error with Fix; a shared section with its pill; a section outside the plan; a page whose template adds nothing; preview loading, ready, refused (the draft-preview refusals: not found, language off, suspended, archived, unavailable) |
| Picker      | New and Library tabs; a tile picked; plan-locked and feature-locked tiles; library empty ("No modules to add yet."); no matches                                                                                                                                                                                                         |
| Publish     | nothing shared; one shared module; several; copy made                                                                                                                                                                                                                                                                                   |
| Modules     | loading; grouped rows; each filter; empty; empty after filtering; a plan-locked type                                                                                                                                                                                                                                                    |
| Templates   | each tab; several templates of a kind; no hero; preview with dimmed content                                                                                                                                                                                                                                                             |
| Navigation  | an item open with sub-items; a broken link; empty menu ("No menu items yet.")                                                                                                                                                                                                                                                           |
| Guide       | a chapter with and without pages; an add input open; a paste over 50 lines refused; a switch locked on another language; nothing to publish; some pages refused at Publish                                                                                                                                                              |
| Redirects   | automatic read-only; manual open; the loop refusal once #8396 lands                                                                                                                                                                                                                                                                     |

## Accessibility

| Component            | Requirements                                                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page tree            | A `ul` tree with `aria-level`, `aria-expanded` on parents; the toggle named "Show sub-pages of {title}"; keyboard pick-up, move, indent and outdent with live announcements |
| Sections list        | The foundation's sortable list; the in-place module form labelled by its row title                                                                                          |
| Picker               | Tabs with arrow keys; tiles a radio group; a locked tile focusable with its reason as its description; the dialog `dialog` role with focus to the first tile                |
| Shared-change dialog | `alertdialog`; focus to "Publish everywhere"; each "View" names its page and that it opens a new tab                                                                        |
| Preview              | The frame titled "Preview of {page title}"; the device and mode controls a labelled toolbar; the outline is decorative                                                      |
| Glyphs               | Decorative (`aria-hidden`); the type's name is always text beside it                                                                                                        |
| Modules table        | Group heading rows as `rowheader`s spanning the row                                                                                                                         |
| Redirects            | The read-only notice is the form's description                                                                                                                              |

## What stays out

- The post editor (#8394), which shows the post template's sections with this epic's template card and the post's own with this epic's sections field, and publishes them through this epic's publish.
- The language switcher, translations and "not translated yet" (#8395).
- Lookup rules at publish, redirects written when a published page moves, delete refused while in use, the Editor role's limits, sample content (#8396).
- Rich text and images inside modules (#8391, #8392).
- Changing the Sanity schema, or the Studio's page structure.
