# Own content editor: design brief

The brief for the design canvas of a content editor built into
`apps/platform`, replacing the embedded Sanity Studio. It lists every screen,
element and state the canvas has to cover. It is not an implementation plan
and no issues exist for it yet.

## Decided

Agreed with the owner on 2026-12-01.

- Sanity is replaced before launch. Content moves to Postgres as the same
  documents; the editor is ours, in the platform's design language.
- The editor lives inside the platform shell. It is not full-screen.
- Lists are tables. A preview sits beside the form and renders the real site
  components.
- Modules stay a library section. A module is written and translated once and
  added to any page.
- Templates stay a concept with their own section. A template is the repeated
  set of modules for a kind of page, for example every blog post.
- A module edited from inside a page changes everywhere it is used. The warning
  appears at Publish, only when a changed module is used on other pages, and
  offers "Make a copy for this page". A template's modules are edited only from
  the template.
- Drafts save automatically. Publish is the explicit action. This is a
  deliberate exception to the explicit-save rule of the settings pages.
- Both translation shapes stay (a document per language for pages and posts, a
  value per language inside everything else) behind one language switcher that
  behaves the same on every screen.
- Deleting moves to a trash kept for 30 days.
- Images keep a focal point. Edge trimming is not part of the first release.
- No plan is limited by a count of documents. Media storage is limited per
  plan, each upload has a size limit, and one unadvertised content ceiling
  applies to every plan.

## Roles

| Action                                                 | Editor        | Owner |
| ------------------------------------------------------ | ------------- | ----- |
| Create, edit and publish posts and pages               | Yes           | Yes   |
| Modules, reusable blocks, topics, tags, people, media  | Yes           | Yes   |
| Delete a post or a media file                          | Yes, to trash | Yes   |
| Delete or unpublish a page                             | No            | Yes   |
| Templates, navigation, footer, redirects, site details | No            | Yes   |
| Restore from trash                                     | Yes           | Yes   |
| Empty the trash                                        | No            | Yes   |

A Reader has no content access. An operator viewing a tenant acts as its
Owner. The canvas shows the Editor's view of a screen wherever a control is
missing or locked for them.

## Navigation

The sidebar's Content section replaces its single Studio item with:

1. Pages
2. Posts
3. Modules
4. Templates
5. Media
6. Navigation
7. More: Topics, Tags, People, Reusable blocks, Links, Footer, Redirects, Site
   details, Trash

The operator's view of one tenant gets the same items. The canvas shows the
sidebar expanded and collapsed, and the phone drawer.

## Screens

### Lists

One table pattern serves Posts, Modules, Templates, Topics, Tags, People,
Reusable blocks, Links and Redirects.

- Columns: title, status, languages, last updated, and one column specific to
  the list (topic for Posts, kind and "Used on" for Modules, page kind for
  Templates).
- Header: the list title, the language switcher, a filter, and the "New"
  action.
- Row actions: open, duplicate, delete.
- Modules group by kind (Heroes, Explainers, Proof, Conversion, Posts) and
  filter by "Used on more than one page", "Used once" and "Not used".
- States: loading, empty, empty after filtering, a sample row (starter
  content) with the "Remove sample content" action, a row locked by the plan,
  the stacked phone layout.

### Pages

- A tree, not a flat table: Home, Blog index, Topics index, Tags index,
  Privacy, Legal, the cookie statement, and landing pages with their section
  pages nested and reorderable by drag.
- Pages that exist once per language (Home, the indexes, the cookie statement)
  have no "New" or "Delete". The cookie statement shows as locked.
- Topic and tag pages, and privacy and legal documents, list under their index.

### Page editor

- Header: breadcrumb, title, status, language switcher, save status, Preview
  link, Publish.
- Left column, as cards:
  - "From the template": the template's modules, fixed, with a link to edit the
    template.
  - "Sections on this page": the page's own modules as a sortable list. Each
    expands in place to its form. "Add section" opens the module picker.
  - "Page details": title, address with a preview of the full URL, parent
    (landing pages), heading block.
  - "Search and sharing": title, description, sharing image.
- Right column: the live preview with desktop and phone widths and light and
  dark. The module being edited is outlined in the preview.
- Below desktop width the columns become Edit and Preview tabs.

### Module picker

- A dialog (a bottom sheet on phones) with two tabs: "From the library" and
  "New module".
- New: tiles with a picture per module type, grouped by kind.
- Library: a searchable list with kind, languages and "Used on".
- A type outside the plan shows as locked with the reason and an upgrade link.
  A type that needs a feature switched on (newsletter, contact form) says
  which.

### Module editor

Opened from the Modules section, or in place on a page. The same form in both.

- Two groups in every module: Content and Appearance (layout, alignment,
  spacing, divider, variant).
- "Used on": the pages and templates that include it, as links.
- Twenty-four module types share the field components below. Four need a
  designed repeater: pricing (tiers with features and prices), timeline
  (items), stats (items) and logo wall (logos).

### Template editor

- The hero and the ordered modules for a kind of page, using the same sortable
  list and module picker as a page.
- "Used by": how many pages follow this template.
- The preview shows a sample page of that kind.

### Post editor

- Writing first: title and body in one column at reading width.
- A side panel (a second tab on phones) with: address, publish date, author,
  topic, tags, cover image with alt text, featured, search and sharing.
- Summary (takeaways): the generated summary, its "to review" state, edit and
  regenerate, and the monthly allowance left.
- Newsletter (Growth): "Send to subscribers" with its send dialog and status,
  and "Send a test to me".
- Preview opens the draft on the real site.

### Article editor

The rich text field used for post bodies and content modules.

- Toolbar: paragraph, three heading levels, quote, bold, italic, code,
  underline, strike-through, subscript, superscript, link, lists where the
  field allows them, insert.
- Link dialog: a page or post on this site, a saved link, or a web address;
  and the cookie-settings link.
- Insert menu, each with its own inline form: image (with alt text, caption
  and focal point), code block (language and filename), aside, expandable
  section, table, cookie list.
- Table: add and remove rows and columns, header row, and the column limit
  message.
- Lighter variants of the same field: heading text (one highlight mark),
  paragraph text (no toolbar beyond bold, italic and link), listed text
  (lists and links).
- States: empty with a placeholder, focused, a block selected, an embed in
  error, read-only.

### Media

- A grid with search, sort and upload (button and drag-and-drop).
- One image: preview, alt text per language, focal point, dimensions, size,
  "Used on", replace, delete.
- Focal point control: the image with a draggable point, and small previews of
  the wide, square and tall crops.
- Storage: how much of the plan's allowance is used, the warning near the
  limit, and the refusal at the limit with an upgrade link.
- Media picker: the same grid in a dialog, with upload in place.
- States: uploading with progress, upload refused (type, size, storage),
  empty library, an image in use that cannot be deleted.

### Navigation and Footer

- Navigation: a sortable list of links, each with optional sub-items one level
  deep, and the brand tagline items.
- Footer: link groups, social profiles, cookie-settings items and the small
  print, each a sortable repeater.
- A link points to a page or post on this site, or to a web address.

### Redirects

- A table of from, to, kind and whether it was created automatically.
- An automatic redirect (made when a published landing page moves) is
  read-only and says why it exists.
- States: a chain or loop refused with its message.

### Topics, Tags, People, Reusable blocks, Links, Site details

Plain forms from the field components below, in the standard settings-page
layout. Reusable blocks are FAQ entries, testimonials and features, picked by
the modules that list them.

### Trash

- A table of deleted items with who deleted them, when, and days left.
- Restore, and for the Owner "Delete forever" and "Empty trash", each
  confirmed.

## Field components

| Component                            | In the platform today                           |
| ------------------------------------ | ----------------------------------------------- |
| Text, multi-line text, number        | Yes                                             |
| Switch, checkbox, segmented control  | Yes                                             |
| Select, radio group                  | Yes                                             |
| Option tiles with pictures           | Partly (the preset picker)                      |
| Address (slug) with full-URL preview | Partly (the site address input)                 |
| Web address                          | Yes, as a text input with validation            |
| Date and time                        | No                                              |
| Image with alt text and focal point  | No (the upload field covers logos only)         |
| Reference picker, one and many       | No                                              |
| Sortable list and repeater           | No                                              |
| Rich text                            | Partly (the email editor: marks and links only) |
| Switch that reveals dependent fields | No                                              |
| Per-language field                   | Partly (Voice edits one language at a time)     |

Every field shows: label, optional help, required mark, inline error,
read-only, locked by the plan, and "not translated yet" when the current
language has no value and the default language does.

## States every editor screen shows

- Status: Draft, Published, Changed (published with unpublished edits),
  Scheduled, and Sample for starter content.
- Save status: saving, draft saved, could not save with retry.
- Publish: pressing it with problems opens the list of what to fix, each
  linking to its field; with none it publishes. It is disabled only when
  there is nothing to publish.
- Publish that touches other pages: the list of affected pages, with "Publish
  everywhere" and "Make a copy for this page".
- Changed elsewhere: another person saved this document since it was opened;
  reload or keep editing a copy.
- Delete: confirmation; refused with the list of places that use the item.
- An archived site: every control read-only under the standard notice.
- A language that is not live yet: editable, marked as not visible to readers.
- A site with one language: no language switcher and no per-language controls.

## Rules the design has to leave room for

These exist in the Studio today as validation and are kept.

- An address is unique within a language.
- One page of each single kind per language.
- The default language must be filled before publishing.
- A landing page cannot be its own ancestor.
- Pricing has one highlighted tier at most.
- A table has a maximum number of columns; some texts have a maximum number of
  words.
- A module outside the plan cannot be added, and one already on a page shows a
  warning.
- An embed accepts only supported addresses.
- A scheduled post is hidden until its publish date.

## Phones

Every screen is drawn at 390, 820 and 1280 wide, per the platform standard.
Lists stack. Editors use Edit and Preview tabs. Dialogs become bottom sheets.
Sortable lists offer "Move up" and "Move down" as well as drag.

## Not in the first release

- Version history and restore of earlier versions.
- Two people editing the same document at once, and presence.
- Folders and tags in Media.
- Edge trimming of images.
- Search across all content.

## The canvas

https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM, accepted by the owner on
2026-12-01. It is the reference for every editor ticket.

Settled on it:

- The language switcher sits in the page header, beside Publish.
- An opened section expands in place and pushes the others down.
- A template's modules sit in their own card above the page's sections,
  marked Fixed, with a link to the template.
- Each module type has a glyph, drawn in the colours the Look page's glyphs
  use, in the module picker.
- The content model holds no copy: labels, help text, option names and rule
  messages live in the platform's five language catalogues.

Fourteen boards: the posts list, the Modules library, Media, More, the page editor,
the post editor, the module picker with its dialogs, the page editor on a
phone, the page tree, the template editor, Navigation with Redirects and
Trash, the article editor's link, insert and table tools, the Guide builder,
and a guide in "New page", in Pages and in the page editor.

Not drawn yet: the Footer, the lists under More (Topics, Tags, People,
Reusable blocks, Links, Site details), and phone layouts beyond the page
editor.
