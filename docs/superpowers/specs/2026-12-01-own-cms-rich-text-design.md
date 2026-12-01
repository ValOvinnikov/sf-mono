# Own CMS: rich text design

The design behind epic #8391, "an editor writes an article in the platform". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the form it plugs into is `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`; the descriptions it reads are `docs/superpowers/specs/2026-12-01-own-cms-content-model-design.md`.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from two of its boards: `#artboard-PostEditor` (the article body, its toolbar, a selected image block and an aside; the post's side panel is epic #8394's) and `#artboard-ArticleDialogs` (the link dialog, the insert menu, the code block's form, a table at its column limit, and an insert that failed).

## What this epic delivers

- Every rich-text field in the content model becomes editable in the form engine, through its `RICH_TEXT` field-kind slot, which the foundation ships locked with "You can edit this here soon."
- One field, driven by the field's rich-text description, serves the five rich-text types and the table's cells. Nothing is hand-built per type.
- A link dialog for the four kinds of link a text may hold.
- An insert menu, opened from the toolbar or by typing `/`, and an editable block for each of the six things an article can hold besides text: image, code block, aside, expandable section, table and cookie list.

The stored value is exactly what the site renders today. The editor writes the members the generated types in `packages/config/src/sanity/generated/types.ts` declare (`ArticleText`, `ExpandableSectionText`, `ListedText`, `ParagraphText`, `HeadingText`, `Table`, `BodyImage`, `Code`, `Aside`, `CookieList`, `ExpandableSection`, `LinkRef`, `CookiePreferencesLink`), which `apps/web/src/components/shared/portable-text/` renders through `packages/service/src/shared/fragments/portable-text/` and `…/transformers/portable-text/`. Nothing in `apps/web`, `packages/service` or `packages/ui` changes.

## Where rich text appears

| Type                    | Fields                                                                                                                                   | Editable from                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `paragraphText`         | `person.bio`; also `module_contactForm.privacyNote`, `timelineItem.body`, `aside.body`                                                   | People now; modules with #8393; asides here    |
| `listedText`            | `block_faq.answer`, `block_testimonial.quote`; also `module_cta.content`, `featureHighlight.body`                                        | Reusable blocks now; modules with #8393        |
| `headingText`           | `moduleHeadingBlock.heading`, so `block_feature.headingBlock`; every module's heading block                                              | Reusable blocks now; modules with #8393        |
| `articleText`           | `page_post.content`, `page_privacyDocument.content`, `page_legalDocument.content`, `page_cookieStatement.content`, `module_content.body` | Posts with #8394; pages and modules with #8393 |
| `expandableSectionText` | `expandableSection.body`                                                                                                                 | Inside an article's expandable section         |
| Table cell              | `table.rows[].cells[].value`                                                                                                             | Inside an article's table                      |

So this epic makes People's bio, the FAQ entry's answer, the testimonial's quote and the feature's heading editable on a Postgres site; their image fields stay locked until epic #8392. An article-text field is first reachable when epic #8394 opens Posts or epic #8393 opens Pages and Modules. Until then it is verified by its component tests; the epic's manual test runs its article steps once either section exists.

`PostTakeaways.summary` is a sixth, inline rich text (paragraphs, bulleted and numbered lists, bold, italic, no links). Its description sits on the `postTakeaways` object (#8370), and this field builds its editor from it like the named types; the post's summary card in epic #8394 renders it with this field. A table cell's one-line rich text is described the same way.

A `LOCALIZED` rich-text field edits the default language's value, as every localized field does in the foundation; other languages are epic #8395's.

## What each type allows

The field reads all of this from the type's description (#8370); the table restates it only to show what the toolbar offers.

| Type                    | Styles                       | Lists            | Marks                                                   | Links                 | Inserts                                                          | One line |
| ----------------------- | ---------------------------- | ---------------- | ------------------------------------------------------- | --------------------- | ---------------------------------------------------------------- | -------- |
| `articleText`           | Paragraph, H2, H3, H4, Quote | Bullet, numbered | Bold, italic, code, underline, strike, sub, superscript | Link, cookie settings | Image, code block, aside, expandable section, table, cookie list | No       |
| `expandableSectionText` | Paragraph, H4, Quote         | Bullet, numbered | The same seven                                          | Link, cookie settings | Image, code block, aside, cookie list                            | No       |
| `listedText`            | Paragraph                    | Bullet, numbered | Bold, italic, sub, superscript                          | Link                  | None                                                             | No       |
| `paragraphText`         | Paragraph                    | None             | Bold, italic, sub, superscript                          | Link                  | None                                                             | No       |
| `headingText`           | Paragraph                    | None             | Highlight                                               | None                  | None                                                             | Yes      |
| Table cell              | Paragraph                    | None             | Bold, italic                                            | Link                  | None                                                             | Yes      |

The editor offers a control only for what the description allows, so it cannot write a mark the site's renderer would drop. Pasted text keeps only what the type allows; the editor's own paste conversion runs against the same schema.

## Shared and new

The platform already has `apps/platform/src/components/shared/portable-text-editor/` on `@portabletext/editor`, used by the email template editor and by Voice. The article field extends it; it does not replace it. Email and Voice behave exactly as before: same toolbar, same marks, same inline web-address link control, same sizes.

| Part                                                                                                                                                                               | Today                                         | After this epic                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EditorProvider`, `NodePlugin`, the mutation listener, `PortableTextEditable` with label, id, invalid and description, control modes                                               | Shared                                        | Shared, unchanged                                                                                                                                                                                           |
| Node renderers                                                                                                                                                                     | A fixed list: `strong`, `em`, `block`, `link` | Shared, chosen from the schema: a renderer per decorator (`strong`, `em`, `code`, `underline`, `strike-through`, `sub`, `sup`, the highlight mark) and per style (`normal`, `h2`, `h3`, `h4`, `blockquote`) |
| Text block                                                                                                                                                                         | Paragraph or H2, list runs                    | Shared, also H3, H4 and quote                                                                                                                                                                               |
| Toolbar (Base UI `Toolbar`, toggle button, glyph, tooltip)                                                                                                                         | Bold, italic, Heading, two lists, Link        | Shared: a toggle per decorator the schema has; the single Heading toggle while the schema's styles are paragraph and H2 alone (email); a style menu when it has more; a More formatting menu                |
| `getSchemaFormats`                                                                                                                                                                 | Six booleans                                  | Shared, extended to every decorator and style                                                                                                                                                               |
| Inline web-address link control                                                                                                                                                    | Shown for a `link` annotation with `href`     | Shared, unchanged, still email's and Voice's                                                                                                                                                                |
| Extension points                                                                                                                                                                   | None                                          | Shared: a link control, end-of-toolbar controls, a block-object renderer and editor behaviours, passed as one grouped prop (the component is at the seven-prop ceiling)                                     |
| One-line behaviour                                                                                                                                                                 | None                                          | Shared, from the schema, through `@portabletext/plugin-one-line`                                                                                                                                            |
| Token decorations                                                                                                                                                                  | Email and Voice                               | Unchanged                                                                                                                                                                                                   |
| The rich-text field, its schema builder, `linkRef` and cookie-settings annotations, the link dialog, the insert menu and `/`, the block card, the six insert forms, the table grid | —                                             | New, under `components/features/content-editor/fields/rich-text-field/`, because the content editor is their only domain                                                                                    |

## The field

`RichTextField` turns a rich-text description into an editor schema (decorators, styles, lists, annotations, block objects, one line) and renders the shared editor with the content editor's extensions. The form engine's `field-kinds/rich-text.tsx` renders it instead of the locked placeholder.

- **Size.** Paragraph, listed and article text use the shared editor's `MD` shell (toolbar above a bordered text area). Heading text uses the `SM` shell at the height of a one-line text input, its toolbar holding Highlight alone. A table cell has no shell; see the table.
- **Article layout.** An article-text field sets its text at reading width (`max-w-prose`), body `text-platform-16` with a relaxed line height, H2 `text-platform-20`, H3 `text-platform-16` and H4 `text-platform-15`, each semibold. The board's 680px column and 16px body are this; its 21px H2 rounds to the platform's 20.
- **Placeholder.** Article and expandable-section text: "Write, or press / to insert…" in `platform-muted`. The others take their field's help as their only prompt and show no placeholder.
- **Highlight.** The heading text's highlight mark shows on `platform-brand-weak`.
- **States.** Empty with its placeholder; focused (the field focus ring); a block selected; a block in error; read-only (archived site, or a read-only field), which hides the toolbar and keeps the text selectable.
- **Before an insert's editor exists.** A member the field cannot edit yet shows as a locked block card naming its kind with "You can edit this here soon." It keeps its value, its place and its `_key`; nothing in a stored value is ever dropped or rewritten by opening and saving it.

## Toolbar

Board: `#artboard-PostEditor`.

| Position | Control                                                                                                       | Shown when                              |
| -------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1        | Style menu: Paragraph, Heading 2, Heading 3, Heading 4, Quote (the current style as its label, "Paragraph ▾") | The type has more styles than paragraph |
| 2        | Bold, Italic                                                                                                  | The type allows them                    |
| 3        | Underline, Code                                                                                               | The type allows them                    |
| 4        | Highlight                                                                                                     | Heading text                            |
| 5        | Subscript, Superscript, Strike-through, in a More formatting menu (`ICONS.MORE`)                              | The type allows any of them             |
| 6        | Link                                                                                                          | The type has a link annotation          |
| 7        | Bulleted list, Numbered list                                                                                  | The type allows them                    |
| 8        | Insert ▾ (`ICONS.PLUS`)                                                                                       | The type has inserts                    |

- Quote is in the style menu, not a toggle of its own; it is a block style. The board's separate Quote button and single "List" button become the style menu's Quote and the two list toggles the email toolbar already has.
- For listed and paragraph text, which have no strike-through, the More formatting menu holds subscript and superscript.
- The toolbar sticks to the top of the field while the field scrolls under the top bar (`position: sticky`), as on the board.
- **Phones (below `md`):** the toolbar keeps the style menu, Bold, Italic, Link and Insert; Underline, Code and the lists move into More formatting. Every control is at least 44px. The toolbar never scrolls sideways.
- **Keyboard:** the toolbar is one tab stop (Base UI `Toolbar`, roving focus): Left and Right move between controls, Home and End jump to the ends, Tab leaves. Escape in the toolbar returns focus to the text where the selection was. Shift+Tab from the text reaches the toolbar.
- Each toggle is pressed while its mark or list is active at the selection; the style menu shows the current block's style as checked.

### Shortcuts

`⌘` on a Mac, `Ctrl` elsewhere. A toggle's tooltip names its shortcut and its `aria-keyshortcuts` carries it.

| Shortcut                               | Does                                   | Bound by                               |
| -------------------------------------- | -------------------------------------- | -------------------------------------- |
| `⌘B`, `⌘I`, `⌘U`                       | Bold, italic, underline                | The editor's built-in shortcuts        |
| `⌘'`                                   | Code                                   | Built in                               |
| `⌘⇧X`                                  | Strike-through                         | Built in                               |
| `⌘⌥0`, `⌘⌥2`, `⌘⌥3`, `⌘⌥4`             | Paragraph, Heading 2, 3, 4             | Built in, where the type has the style |
| `⌘K`                                   | Opens the link dialog on the selection | A behaviour this epic adds             |
| `/` at the start of an empty paragraph | Opens the insert menu                  | A behaviour this epic adds             |
| `⌘Z`, `⌘⇧Z`                            | Undo, redo                             | Built in                               |

A shortcut for a mark or style the type does not allow does nothing.

## Links

Board: `#artboard-ArticleDialogs` ("Link").

### What a link is stored as

A link in rich text is a `LinkRef` annotation: a reference to a `link` document, which holds the destination. The text never stores a web address or a page reference itself, and the site reads the destination from the link document (`to-portable-text-mark-def.ts`, `to-link-document.ts`). So every link the dialog makes points at a `link` document:

| Tab          | On Save                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page or post | Reuse a published internal `link` document that points at the chosen page or post; otherwise create one (title and default-language label from the page's title, `linkType` internal, the page as its internal reference) |
| Saved link   | Point at the chosen `link` document                                                                                                                                                                                       |
| Web address  | Reuse a published external `link` document with the same default-language address and the same "Open in a new tab"; otherwise create one (title and label from the address's host and path)                               |

- A created link document is published at once, through the same database functions New (#8414) and Publish (#8405) use, without a call to the site: no published document points at it yet, and the article's own publish refreshes the site. A draft-only link document would render as plain text on the site, because the site reads published copies.
- Editing an existing link never changes the shared link document. Choosing another destination re-points the annotation at another link document, found or created as above. A link document is edited in Links.
- The Saved link tab lists only link documents with a published copy.
- The Studio does the same today: a link in rich text is made by choosing or creating a `link` document from the reference picker.

### The dialog

- Opened by the toolbar's Link, by `⌘K`, or by activating linked text. With no text selected, Link is disabled with the reason "Select the text to link".
- Title: "Add a link", or "Edit link" for an existing one.
- "Link to": a `SegmentedControl` with Page or post, Saved link and Web address. An existing link opens on Page or post for an internal link document, Web address for an external one, with the destination filled in.
- **Page or post:** "Find a page or post" search over the candidates the `link` type's internal-reference field allows (its description's `to` and filter), listed with title and a meta line "{address} · {kind} · {status}". Loaded on first open with the shared `Spinner`; "No page or post matches "{search}"." when empty.
- **Saved link:** "Find a saved link", the published link documents by title, with "{kind} · {destination}".
- **Web address:** "Web address" (`type="url"`), hint "Include https://", the `link` type's address rule message under it when invalid; and "Open in a new tab", which only an external link stores and the site honours, so it is offered on this tab alone.
- "Link to cookie settings instead": for article and expandable-section text only, a link-styled button that closes the dialog and marks the text with the cookie-settings annotation (`CookiePreferencesLink`). Editing cookie-settings text opens the dialog with "Opens cookie settings" and "Link to a page or address instead".
- Footer: "Remove link" (`DANGER`, only for an existing link) on the left; Cancel and Save on the right. Save is pending ("Saving…") while a link document is found or created; a failure shows "Couldn't save the link. Try again." in the dialog and keeps it open.
- The shared `Dialog`: centred at `max-w-md` from `md`, a bottom sheet below it with full-width stacked buttons, Save on top.
- Focus starts in the search or address input; Escape cancels; focus returns to the text with the link's text selected.

### Links whose destination is gone

On the site nothing changes: a link whose link document was deleted, or whose page is gone, reads as plain text, as today.

In the editor the field resolves the link documents its value points at when it opens. A link whose link document is missing or in the trash, or whose page is missing, shows its text with a dotted `platform-bad` underline and the description "Link destination deleted"; its dialog reads "The link it pointed to was deleted." (or "The page this link goes to was deleted.") above the tabs, with the tabs ready to choose another, and Remove link.

## Insert menu

Board: `#artboard-ArticleDialogs` ("Insert").

- Opened by Insert ▾ in the toolbar, or by typing `/` at the start of an empty paragraph. After `/`, typing filters the items by name; Enter inserts the highlighted one; Escape closes the menu and leaves the `/` as typed; Backspace past the `/` closes it.
- A `MenuSurface` (Base UI `Menu`): each item an icon tile on `platform-pill-neutral`, its name and a one-line hint in `Text variant="meta"`, at least 44px high. Up and Down move, Home and End jump.
- Items, in this order, each only when the type allows it and its editor exists:

| Item               | Icon            | Hint                           |
| ------------------ | --------------- | ------------------------------ |
| Image              | `ICONS.IMAGE`   | From Media, or upload          |
| Code block         | `ICONS.CODE`    | With a language and filename   |
| Aside              | `ICONS.COMMENT` | A note set apart from the text |
| Expandable section | `ICONS.UNFOLD`  | Hidden until a reader opens it |
| Table              | `ICONS.TABLE`   | Up to {max} columns            |
| Cookie list        | `ICONS.COOKIE`  | The cookies your site sets     |

- Inserting puts the new block after the current paragraph (replacing it when it is empty or holds only the `/`), with a new `_key`, opens its form in place, moves focus to the form's first field, and announces "{kind} inserted." in a polite live region.
- Image is offered only once the media picker from epic #8392 exists. Until then existing images in a text show as the locked block card.

## Embedded blocks

Board: `#artboard-PostEditor` (the selected image, the aside).

Every inserted member is a block card in the flow of the text.

- **Card:** `platform-surface-2` ground, `platform-line` border, `rounded-platform-control`; a head with the kind's name (`Text variant="meta"`, semibold) and a one-line summary (the aside's kind and first words, the code block's filename and language, the section's title, the table's size, the image's alt text).
- **Selected:** a `platform-selected-edge` ring, as on the board's image. A card is selected by clicking it or by moving the text cursor onto it; Enter on a selected card opens its form.
- **Actions** (`XS` buttons in the head, and a More actions menu on phones): Edit (Close when open), Move up, Move down, Remove. Move up is disabled on the first member, Move down on the last. Remove asks nothing; Undo brings it back. Each is announced: "{kind} moved up.", "{kind} removed."
- **Form in place:** Edit opens the member's form under its head, pushing the text below down, as the board's code block form shows. Focus moves to its first field; Close returns focus to the card. Only one form is open at a time.
- **Problems:** a member with a problem from the validator carries `platform-bad-weak` ground and a `platform-bad-line` border, its message, and "Fix", which opens its form at the field. The publish problems dialog's link to a field inside a member opens that member's form and focuses the field, through the form engine's reveal mechanism (#8416).
- **Failed insert:** a member whose content cannot be shown (an image whose file was deleted from Media) shows the board's failed state: `platform-bad-weak` ground, `platform-bad-line` border, the message in `platform-bad`, and `XS` actions to fix or remove it.
- **Read-only:** the card shows its summary and no actions.

## The inserts

| Insert             | Stored as (generated type) | Form                                                                                                                                                                  |
| ------------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Image              | `BodyImage`                | The image field of #8392 (its picker, thumbnail, Alt text, Focal point for this use, Replace and deleted state); Layout (Inline, Full bleed, Float left, Float right) |
| Code block         | `Code`                     | Language (select), Filename, Code (monospace), Lines to highlight                                                                                                     |
| Aside              | `Aside`                    | Kind (select: the six aside kinds), Text (paragraph text)                                                                                                             |
| Expandable section | `ExpandableSection`        | Title, Content (expandable-section text: paragraph, H4, quote, lists, the seven marks, links, and the image, code block, aside and cookie list inserts)               |
| Table              | `Table`                    | The grid below                                                                                                                                                        |
| Cookie list        | `CookieList`               | None; the card reads "The cookies your site sets, filled in automatically."                                                                                           |

- **Image.** No caption: `BodyImage` has none and the site shows none. The block's form is the media epic's image field, the same one every image field in the editor uses, so the picker, the thumbnail at the focal point, alt text, Focal point for this use, Replace and the "deleted from Media" state are built once, there; this epic adds Layout and the card. The card shows the field's thumbnail with "Alt text: {alt}", as on the board.
- **Code block.** Language lists the languages the Studio's code input offers today, by their names, with "Plain text" for none; the values are that library's (`csharp`, `golang`, …) and live in a platform const, because the platform is the only reader. The code is a `Textarea` in `font-platform-mono` on `platform-surface-2`; the board's dark panel has no platform token, so the platform surface wins. "Lines to highlight" takes "3, 5–7" and stores the line numbers; it is the Studio's line-click highlighting as text. On phones Language and Filename stack.
- **Aside.** Kind's option names are the catalogue's for the aside kinds, which the site already names in its own catalogue. Text is a nested paragraph-text field.
- **Expandable section.** Content is a nested rich-text field of the expandable-section type: no expandable section or table inside, and H4 as its only heading.

### Table

Board: `#artboard-ArticleDialogs` ("Table · a cell selected").

- A new table is three columns by three rows with the first row a header.
- **Grid:** a `table` with `platform-line` cell borders; header cells on `platform-surface-2` with `scope="col"`. Each cell holds a one-line rich text with bold, italic and links. Only the selected cell runs an editor; the others show their formatted text, which keeps a large table fast.
- **Selected cell:** `platform-selected-tint` ground with a 2px `platform-selected-edge` outline.
- **Table toolbar** (Base UI `Toolbar` on `platform-surface-2` with a `platform-line` border): "Row above", "Row below", "Column left", "Column right", "Delete row", "Delete column" (the delete pair in `platform-bad`), each with `ICONS.PLUS` or none. They act on the selected cell and are disabled without one. Column left and Column right are disabled at the column limit, with the reason as their description. Deleting the last row or column is disabled.
- **Footer:** "First row is a header" (`Checkbox`, writing `headerRows` 1 or 0; a stored value above 1 shows checked and is kept until unchecked); at the limit, "{count} of {max} columns. A table can't be wider." in `platform-warn`; and the help "A cell takes bold, italic and links, nothing else." in `Text variant="meta"`.
- **Column limit.** The editor stops at six columns. The existing rule warns from five ("Readers on phones will scroll this table sideways…", `TABLE_COLUMN_COUNT` at `TABLE_COLUMN_WARNING_THRESHOLD`) and keeps doing so; a table copied from the Studio with more than six columns opens as it is, with column adding disabled.
- **Keyboard:** Tab and Shift+Tab move between cells, row by row; Tab in the last cell leaves the table. Arrow keys move the caret in a cell's text.
- **Phones:** the grid scrolls sideways inside the card; the table toolbar wraps, its buttons 44px.
- New rows and cells carry `_key` and the `row` and `cell` types the generated `Table` declares.

## Validation

The form engine runs `validateContentDocument` after every change and shows a field's problems once it has been left or a publish tried. For rich text that means: heading text's one line ("Keep the heading to one line."), the default language filled, the table's column warning, and every required field inside a member (an image's alt text, an aside's kind and text, a section's title and content, a link's document). A member's problem marks its card; the field's own problem shows under the field.

## Accessibility

| Part            | Requirements                                                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text area       | Labelled by `FormField`; `aria-multiline` except one-line types; read-only keeps the `textbox` role, as the shared editor does today                                                        |
| Toolbar         | `role="toolbar"` named "Formatting"; one tab stop with roving focus; toggles announce pressed; style menu items announce checked; Escape returns to the text                                |
| Shortcuts       | Named in tooltips and `aria-keyshortcuts`                                                                                                                                                   |
| Link dialog     | `role="dialog"` named by its title; the tab set as a pressed toggle group; results as a listbox with the selected option; focus to the input; Escape cancels; focus back to the linked text |
| Broken link     | The text's description "Link destination deleted"; colour is not the only sign (dotted underline)                                                                                           |
| Insert menu     | Menu pattern; `/` opens it with focus kept in the text and `aria-activedescendant` on the highlighted item                                                                                  |
| Block insertion | "{kind} inserted.", "{kind} moved up.", "{kind} moved down.", "{kind} removed." in a polite live region                                                                                     |
| Block card      | A focusable group named "{kind}: {summary}"; its form labelled by the card's head; focus into the form on Edit, back to Edit on Close                                                       |
| Table           | Real `table` with header cells; each cell's editor named "Row {row}, column {column}"; the toolbar's disabled reasons as descriptions                                                       |
| Phones          | Every control 44px or more; text 16px                                                                                                                                                       |

## Element inventory

The boards set layout, elements, states and copy. Where a board's size, radius or colour differs from the platform standard, the platform wins, as the foundation's inventory already sets for cards, buttons, inputs, labels and dialogs. Colours are tokens from `apps/platform/src/styles/platform-theme.css`.

### `#artboard-PostEditor` (the article body)

| Element                  | Board                                                                               | Built as                                                                                      | Wins                     |
| ------------------------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------ |
| Toolbar                  | Sticky; `surface-2` ground, `line` border, 10px radius, 4px padding                 | The shared toolbar: `platform-surface-2`, `platform-line`, `rounded-platform-control`, sticky | Platform radius          |
| Toolbar button           | 32px, 6px radius, 13px                                                              | The shared toggle button: `sm` from `md`, 44px below                                          | Platform                 |
| Pressed button           | `line-2` ground, 600                                                                | `platform-selected-tint` with `platform-selected-edge`, pressed state                         | Platform                 |
| Separators               | 1px × 20px `line`                                                                   | `Toolbar.Separator`, `platform-line`                                                          | Same                     |
| "Paragraph ▾"            | Text button with a caret                                                            | Style menu (Base UI `Menu`) with `ICONS.CHEVRON_DOWN`                                         | Board                    |
| B, I, U, `</>`           | Letter glyphs                                                                       | `ICONS.BOLD`, `ITALIC`, `UNDERLINE`, `CODE`, each with a tooltip                              | Platform                 |
| "Link"                   | Text button                                                                         | `ICONS.LINK` toggle named "Link"                                                              | Platform                 |
| "List"                   | One text button                                                                     | "Bulleted list" and "Numbered list" toggles                                                   | Schema                   |
| "Quote"                  | Text button                                                                         | The style menu's Quote                                                                        | Schema                   |
| "+ Insert ▾"             | Text button, 600                                                                    | `ICONS.PLUS` + "Insert" + `ICONS.CHEVRON_DOWN`, opening the insert menu                       | Board                    |
| Strike, sub, superscript | Not drawn                                                                           | More formatting menu (`ICONS.MORE`)                                                           | Brief                    |
| Body text                | 16px, line height 1.65, 680px column                                                | `text-platform-16`, relaxed leading, `max-w-prose`                                            | Same                     |
| H2                       | 21px, 600                                                                           | `text-platform-20`, semibold                                                                  | Platform                 |
| Highlighted span         | `#fff1c2` behind "We never count posts."                                            | Not a mark of article text; read as the text selection                                        | Schema                   |
| Selected image           | 2px near-black frame, 10px radius, 8px padding                                      | Block card, `platform-selected-edge` ring, `rounded-platform-control`                         | Platform radius          |
| Image preview            | 150px `line-2` box with file name and size                                          | The image at its focal point; while loading, a `Skeleton`                                     | Board layout             |
| Image caption row        | "Alt text: …" 12.5px muted; Focal point and Replace 28px                            | `Text variant="meta"`; the image field's `XS` buttons (#8392)                                 | Platform                 |
| Aside                    | `surface-2` ground, `line` border, 10px radius; "Aside" 12px 600 muted; 14.5px text | Block card with the aside's kind name as its head, text `text-platform-14`                    | Platform radius and size |
| Placeholder              | "Write, or press / to insert…" in `#7a8394`                                         | `platform-muted`                                                                              | Platform (contrast)      |

### `#artboard-ArticleDialogs`

| Element                           | Board                                                                         | Built as                                                                                                                          | Wins                     |
| --------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Dialog                            | 14px radius, title rule, 17px 600 title                                       | Shared `Dialog`: `rounded-platform`, its title style, bottom sheet below `md`                                                     | Platform                 |
| Dialog title                      | "Link"                                                                        | "Add a link" / "Edit link"                                                                                                        | Platform (names the act) |
| "Link to" tabs                    | Pill strip on `line-2`, selected on white                                     | `SegmentedControl` labelled "Link to"                                                                                             | Platform                 |
| Search                            | Label "Find a page or post", 36px input                                       | `FormField` + `TextInput type="search"`                                                                                           | Platform                 |
| Results                           | Listbox in a 10px-radius frame; "Pg"/"Po" letter tiles; selected on `#fff1c2` | Listbox in `platform-line`, `rounded-platform-control`; no letter tiles; selected row `platform-selected-tint` with checked state | Platform                 |
| Result meta                       | "/pricing · Page"; "/blog/… · Post · Scheduled"                               | "{address} · {kind} · {status}", `Text variant="meta"`                                                                            | Board                    |
| "Open in a new tab"               | Checkbox on the Page or post tab                                              | `Checkbox` on the Web address tab only                                                                                            | Stored shape             |
| "Link to cookie settings instead" | Underlined 13px link                                                          | `Button` `LINK` variant                                                                                                           | Platform                 |
| "Remove link"                     | Red text, no border                                                           | `Button` `DANGER`                                                                                                                 | Platform                 |
| Cancel, Save                      | 36px, side by side                                                            | `Button` secondary and primary; stacked full width below `md`                                                                     | Platform                 |
| Insert menu                       | 6px padding, items 44px, 28px tiles on `#eef0f3`, highlighted `#fff1c2`       | `MenuSurface`; tiles on `platform-pill-neutral`, `rounded-platform-control`; highlight by the menu's own highlighted rule         | Platform                 |
| Insert hints                      | 12px muted                                                                    | `Text variant="meta"`                                                                                                             | Platform                 |
| Code form                         | Language and Filename side by side; dark code panel                           | `Select` and `TextInput` in `FormField`s; `Textarea` `font-platform-mono` on `platform-surface-2`                                 | Platform colour          |
| Table toolbar                     | `surface-2`, `line` border, 10px radius, 28px buttons, red delete pair        | Base UI `Toolbar`, `platform-surface-2`, `rounded-platform-control`, `XS` buttons, delete pair `platform-bad`                     | Platform radius          |
| Disabled "+ Column right"         | Greyed                                                                        | Disabled with the reason as its description                                                                                       | Platform                 |
| Table cells                       | `line` borders, 8 × 10px padding, 13px                                        | `platform-line`, `text-platform-13-5`                                                                                             | Platform                 |
| Header cells                      | `surface-2`                                                                   | `platform-surface-2`, `scope="col"`                                                                                               | Same                     |
| Selected cell                     | 2px near-black outline on `#fff1c2`                                           | 2px `platform-selected-edge` outline on `platform-selected-tint`                                                                  | Platform                 |
| "First row is a header"           | Checkbox                                                                      | `Checkbox`                                                                                                                        | Same                     |
| Column count                      | "6 of 6 columns. A table can't be wider." in `#9a3d0b`                        | Same copy in `platform-warn`                                                                                                      | Board                    |
| Cell help                         | 12px muted                                                                    | `Text variant="meta"`                                                                                                             | Platform                 |
| Failed insert                     | `bad-weak` ground, `bad-line` border, `bad` text, 28px Choose and Remove      | Same tokens; `XS` buttons; `rounded-platform-control`                                                                             | Platform radius          |

## Copy

All in the five platform catalogues (en, nl, fr, de, es), under `contentEditor.richText`, except type, field and option names, which are `contentModel.*` entries. English:

- Toolbar: "Formatting", "Paragraph", "Heading 2", "Heading 3", "Heading 4", "Quote", "Bold", "Italic", "Underline", "Code", "Strike-through", "Subscript", "Superscript", "Highlight", "More formatting", "Link", "Select the text to link", "Bulleted list", "Numbered list", "Insert".
- Field: "Write, or press / to insert…", "You can edit this here soon."
- Link dialog: "Add a link", "Edit link", "Link to", "Page or post", "Saved link", "Web address", "Find a page or post", "Find a saved link", "No page or post matches "{search}".", "No saved link matches "{search}".", "Include https://", "Open in a new tab", "Link to cookie settings instead", "Opens cookie settings", "Link to a page or address instead", "Remove link", "Cancel", "Save", "Saving…", "Couldn't save the link. Try again.", "The link it pointed to was deleted.", "The page this link goes to was deleted.", "Link destination deleted".
- Insert menu: "Image", "From Media, or upload", "Code block", "With a language and filename", "Aside", "A note set apart from the text", "Expandable section", "Hidden until a reader opens it", "Table", "Up to {max} columns", "Cookie list", "The cookies your site sets".
- Blocks: "Edit", "Close", "Move up", "Move down", "Remove", "Fix", "{kind} inserted.", "{kind} moved up.", "{kind} moved down.", "{kind} removed.".
- Image: "Alt text: {alt}", "No alt text"; the image field's own strings are #8392's.
- Code: "Plain text", "Lines to highlight", "For example 3, 5–7".
- Cookie list: "The cookies your site sets, filled in automatically."
- Table: "Row above", "Row below", "Column left", "Column right", "Delete row", "Delete column", "First row is a header", "{count} of {max} columns. A table can't be wider.", "A cell takes bold, italic and links, nothing else.", "Row {row}, column {column}", "Select a cell first".

## What stays out

- Markdown-style typing shortcuts ("## " for a heading, "- " for a list).
- An image caption: the stored type has none.
- Uploading, the media grid, the picker, the image field and the focal-point control themselves (#8392).
- The post's title, side panel, summary and sending (#8394); the module and page forms that hold rich text (#8393).
- Other languages' values of a localized rich-text field (#8395), which wraps this field: it takes one value and reports one value, an emptied text as an empty list.
- Refusing to delete a link document that a text uses (#8396).
