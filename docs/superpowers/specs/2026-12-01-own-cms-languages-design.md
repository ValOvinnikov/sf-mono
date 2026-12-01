# Own CMS: languages design

The design behind epic #8395, "one language switcher for all content". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the screens it extends are in `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`; the stored shapes are in `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md` and `docs/superpowers/specs/2026-12-01-own-cms-content-model-design.md`.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from the language control in the header of `#artboard-Main`, `#artboard-PageEditor`, `#artboard-PostEditor`, `#artboard-Modules` and `#artboard-Pages`; "Dutch: not translated yet" under a field on `#artboard-PageEditor` and `#artboard-Media`; the Languages column on the lists; and "NL missing" on `#artboard-Modules`.

## What this epic delivers

- One language switcher, in the header of every content list and every content editor, that behaves the same whichever way the content on the screen is translated.
- On a page that exists once per language: switching opens that language's version, or offers to create it as a copy, linked to the others.
- On everything else: switching changes which language every per-language field shows and edits, and each field says when a language has no value yet.
- Lists that show the chosen language, mark what is not translated, and can be filtered to it.
- A site with one language shows none of this. A language the site keeps but does not publish is editable and marked as not visible to readers.

The foundation (#8390) edits only the default language's value of a per-language field and shows no switcher. This epic adds the rest and changes no stored shape: the read layer keeps reading both shapes exactly as today.

## The two shapes today

| Shape                   | Where it applies                                                                                                                                                                                                                        | How it is stored                                                                                                                                                                                                                                                                                                   | Studio machinery                                                                                                                                                                                                                                                            | How the site reads it                                                                                                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A document per language | The 13 page types in `packages/studio/src/translated-document-types.ts`: Home, the five indexes and the cookie statement once per language; landing pages, posts, topic pages, tag pages, privacy and legal documents many per language | A `language` field on the document (the stored code, `EN`); translations linked by a `translation.metadata` document whose `translations` array holds one `{ _key, _type: 'internationalizedArrayReferenceValue', language, value: { _type: 'reference', _ref, _weak: true, _strengthenOnPublish } }` per language | `@sanity/document-internationalization` (language filter, one create template per language); the in-repo `translation-links` plugin links a one-per-language page to its default-language page                                                                              | Queries filter `language == $locale`; `service.global.translationMap` dereferences each group's members and drops any that no longer exist (`slug.current != null`); one-per-language pages are found by type and language |
| A value per language    | Every other document and object: modules, templates, settings, topics, tags, people, links, reusable blocks, image alt text inside `localizedImageWithAlt`                                                                              | A field holds `[{ _key, _type: 'internationalizedArray<Kind>Value', language, value }]` for string, text and the four rich-text kinds                                                                                                                                                                              | `sanity-plugin-internationalized-array` (`localized-fields-plugin.ts`); `localization-notices` (missing languages per document and per field, untranslated link targets); `single-language-fields` (one plain input on a one-language site); `language-switcher-visibility` | `getLocalizedField` coalesces the request language's value, then the default language's                                                                                                                                    |

The content model (#8366) replaces the Studio machinery with `documentKind` (`ONE_PER_LANGUAGE`, `MANY_PER_LANGUAGE`, plus the `language` field and `translation.metadata`) and the `LOCALIZED` field kind; it holds no editor behaviour. This epic is that behaviour.

One read-path fact shapes the editor: `coalesce` takes the first value that is not null, so a stored empty string or empty block list in a language is shown to readers as empty rather than falling back. The editor therefore never stores an empty value: clearing a language's value removes that language's entry.

## Which languages a site has

| Term              | Source                                                                                                                                         | Meaning in the editor                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Default language  | `tenants.locale`                                                                                                                               | Listed first in the switcher; the language the URL means when it names none; the value every per-language field must have before publishing |
| Offered languages | `tenants.locale` then `tenants.additional_locales`, in stored order                                                                            | The switcher's options; every language the editor can edit                                                                                  |
| Live languages    | `queries.tenants.selectLiveLocalesWithin(tenant, tenant.entitlements)`: the default plus the first stored additional languages the plan allows | What readers can see; the validation context's `liveLanguages`                                                                              |
| Kept language     | Offered and not live: stored past the plan's limit after a downgrade                                                                           | Editable, marked "Kept, not live on your plan" with a notice that readers do not see it                                                     |

- Both lists are derived from the tenant row the layout already holds; nothing is queried again.
- A site has one language when it stores no additional language. It then shows no switcher, no Languages column, no "not translated yet" line and no language filter, and ignores a `language` in the URL.
- This differs from the Studio, which offers live languages only (`studio-config.ts`, `orderLocales(defaultLocale, liveLocales)`) and hides its language machinery when fewer than two are live. A site downgraded to one live language with a kept one therefore shows the switcher, with the kept language marked.
- Today an additional language within the limit is live the moment the Languages page saves it; there is no "added, not yet live" state. The only language offered and not live is a kept one.

## The switcher

### Where it is

| Screen                                 | Board                                          | Position                                                                                                                               |
| -------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| A content list (`ContentListView`)     | `#artboard-Main`, `#artboard-Modules`          | `PageHeader` actions, before "New"                                                                                                     |
| A content editor (`ContentEditorView`) | `#artboard-PageEditor`, `#artboard-PostEditor` | `PageHeader` actions, after the save status and before More actions and Publish                                                        |
| The Pages tree                         | `#artboard-Pages`                              | Its header, before "New page": the tree uses the content lists' header (#8393), so it carries the switcher with no mounting of its own |
| Any editor below `md`                  | `#artboard-PagePhone`                          | Stays in the page header beside the title row; it does not move into the publish bar and does not go into the shell's top bar          |

Every screen built on `ContentListView` or `ContentEditorView` gets it with no work of its own: posts, modules, templates, pages, the module editor, Navigation, Footer, Site details and the More sections.

### What it is

- A `Button` (secondary, `LG`, 44px below `md`) showing the current language's name and `ICONS.CHEVRON_DOWN`, accessible name "Language: {language}", opening a Base UI `Menu` styled with `menuSurfaceVariants`.
- One radio item per offered language, in order: the language's name from `languageNames`, `ICONS.CHECK` on the current one, and a description line in `platform-muted` when one applies:

| Applies when                                                        | Description                                                          |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| The default language                                                | "Default language"                                                   |
| A kept language                                                     | "Kept, not live on your plan" (the Languages page's existing string) |
| A page with no version in that language                             | "Not translated yet"                                                 |
| A page whose version in that language is in the trash               | "In the trash"                                                       |
| A shared document with per-language values missing in that language | "{count} fields not translated"                                      |

- The board's "English ▾" and "EN ▾" use a text arrow and, on the phone board, a code; the platform shows the language name and an icon.

### Where its state lives

- In the URL, as `?language=<tag>` with the language's BCP 47 tag from `LOCALE_BCP47_TAGS` (`?language=nl`). The default language never appears: no parameter means the default.
- An unknown tag, or a language the site does not offer, is treated as no parameter.
- On a page that exists per language, the page's own language wins: opening the English page with `?language=nl` goes to its Dutch version when there is one and to the "no Dutch version yet" state when there is none, so a link always opens the language it names.
- Every link the content section draws keeps the parameter: list rows to their editor, the topbar breadcrumb back to a list, "Used on" links, problem links. The sidebar does not: a sidebar item opens in the default language.
- Choosing a language replaces the URL's parameter with `router.replace` inside a transition, so it adds no history entry per change and Back leaves the screen.
- A content page reads the parameter on the server, so the first render is already in the chosen language.

### What it changes

| Screen shape                                         | Switching to a language                                                                                                    |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| A list of per-language documents (posts, pages)      | Shows that language's documents; "New" creates one in that language                                                        |
| A list of shared documents (modules, topics, links…) | Shows every document, titled in that language, with the default-language title where it has none                           |
| An editor of a per-language document                 | Opens that language's version of the page, or the "no version yet" state                                                   |
| An editor of a shared document or a singleton        | Every per-language field shows and edits that language's value; every other field is unchanged and shared by all languages |
| A page's own modules, edited in place                | Follow the page's language, so translating a page's sections is done from the page                                         |

## A document per language

### Switching

- `ONE_PER_LANGUAGE` types (Home, the indexes, the cookie statement) find a language's version by type and language. `MANY_PER_LANGUAGE` types find it through the page's translation group.
- A version in the trash counts as present for the switcher ("In the trash") and offers no new version: a second document in that language would break "one page of each single kind per language" and the address rule the moment the first is restored.

### No version yet

When the chosen language has no version, the editor shows, in place of the form:

- `PageHeader` with the open page's title, no status badge, no save status, no More actions, no Publish; the switcher showing the chosen language.
- A `Card` with "There's no {language} version yet." and "Readers who choose {language} don't see it.", and a primary "Create {language} version" with the hint "It starts as a copy of the {source} version and is saved as a draft."
- A version in the trash: "The {language} version is in the trash." / "Restore it from Trash to keep working on it." with a link "Open Trash".
- The cookie statement, which the worker writes for every stored language (#8383): "The {language} cookie statement is being added." / "It appears here a few minutes after the language is added." No create action.
- An archived site shows the state without the create action.

### Creating a translation

- **Decision: always a copy, never blank.** The new version copies the open version's current content (its draft where one exists, else its published copy), so the sections, template and structure carry over and only the words need changing. This is what the Studio's create-translation does. A blank page would lose a landing page's sections and template for no gain; deleting what is not wanted is quicker than rebuilding.
- The copy gets a new id and its `language` set to the chosen one. A field whose description says `isCopiedToTranslation: false` gets its default instead. The address (slug) is kept: an address is unique within a language, so the copy cannot collide.
- It is saved as a draft only. The site does not show it until it is published, which then runs through the normal publish (#8416) and revalidates the page's type tag, which the site's translation map also listens to.
- The new document and its link are written together in one statement:
  - the page has a translation group: an entry for the new language is appended; an entry whose document no longer exists (deleted for good) is replaced;
  - it has none: a group is created holding the open page and the new one, `schemaTypes` set to the page type;
  - the group is a `translation.metadata` document with only a published copy, the same shape the Studio writes, its reference rows replaced, and the tenant's `content_version` raised.
- When the language already has a live version (another person created it first) nothing is written and the editor opens that version. When it has one in the trash, nothing is written and the trash state shows.
- Who may create: anyone who may edit pages, the Owner and Editors alike.

### Deleting a translation

- Moving a translation to the trash keeps its entry in the group, so Restore needs nothing more.
- Deleting it for good (#8406) or by expiry (#8410) removes the document; its entry is then left pointing at nothing. The site already ignores such an entry, the editor treats that language as having no version, and creating that language again replaces the entry. The observable result is that deleting a translation unlinks it, without changing the trash's delete functions.
- The group's reference rows are not uses: "Used on" (#8393) and "refused while in use" (#8396) leave out references from `translation.metadata`.
- One page of each single kind per language and a unique address within a language are lookup rules (#8375), run at publish by #8396.

## A value per language

### Editing

- The form engine's `LOCALIZED` field (#8412) reads and writes the entry for the current language instead of always the default language's. The inner control is the field kind's own: text input, text area, or the rich-text field from #8391.
- Typing into a language with no entry adds `{ _key, _type, language, value }`, `_type` being the value wrapper the model's description gives. Clearing a value removes its entry, in every language.
- Saving, publishing and "changed elsewhere" are the foundation's; a per-language edit is an edit of the one document.
- Fields that are not per-language look and behave the same in every language. Editing one changes it for every language, as in the Studio.
- An image's alt text inside a shared document is a per-language string (`localizedImageWithAlt.alt`), so it follows the switcher inside the image field #8392 builds.

### "Not translated yet"

A value counts as present when it is a string with non-space text, a non-empty block list, or a set reference, the rule the default-language rule (#8368) already uses.

| Current language | The field's state                              | Shown under the control (`Text variant="meta"`)                                                                                                                |
| ---------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default          | Has a value; another offered language has none | One line per such language: "{language}: not translated yet", the last words a link that switches to that language and focuses this field (as the boards draw) |
| Default          | Empty                                          | Nothing extra; the default-language rule reports it at publish                                                                                                 |
| Another language | Has a value                                    | Nothing extra                                                                                                                                                  |
| Another language | Empty, the default language has a value        | "Not translated yet. Readers see the {defaultLanguage} text: {text}", the text cut to 120 characters; for rich text, its plain text                            |
| Another language | Empty, and so is the default language          | Nothing extra                                                                                                                                                  |

- A read-only or plan-locked field still shows the lines; the link only switches the language.
- Nested fields (an object's field, an array member's field, a module edited inside a page) behave the same, each line linking to its own field.

### Problems at publish

- "The default language must be filled before publishing" is #8368's rule, run by the foundation's publish (#8416). Its problem link switches to the default language, then reveals and focuses the field.
- A problem in another language's value (a per-language maximum length) switches to that language first.
- A missing translation never blocks publishing, as today.

### Links to untranslated pages

A saved link (`link`) whose destination is a page shows, for each offered language that page has no version in, "Not translated into {language}. {language} readers go to the {defaultLanguage} page." under the destination field, as the Studio does today. The translations come from the same function that lists a page's versions.

## Lists

| List               | Rows in a chosen language | Title                                              | "New"                                          |
| ------------------ | ------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| Per-language types | That language's documents | Its own                                            | Creates one in that language                   |
| Shared types       | Every document            | That language's value, else the default language's | Creates one; its editor opens in that language |

- **Languages column.** Per-language document: its own language and those of its versions, as the foundation built it. Shared document: the default language and each other offered language, the ones with a value missing shown as "{language} missing" in `platform-warn`, as `#artboard-Modules` draws "NL missing". A document is missing a language when one of its per-language values is filled in the default language and empty in that language. Names, never codes.
- **"Not translated" filter.** With a language other than the default chosen, the status filter gains "Not translated {count}" (`?status=untranslated`): for per-language types, the documents in the default language with no version in the chosen language, each opening on its "no version yet" state; for shared types, the documents missing that language.
- **Empty states.** "No {type} in {language} yet." for a per-language list with none in the chosen language; "Everything is translated into {language}." for an empty "Not translated".
- **Data.** The rows already carry each document's language, its translation group and its title's stored values (#8403). For shared types the list rows also report which of the offered languages the document is missing, computed in Postgres from the stored copy, so no body reaches the platform.
- The module picker's library tab (#8393) and the Pages tree (#8393) use the same Languages cell and the same rules.

## A language that is not live

- Editable everywhere, like any other.
- The switcher marks it "Kept, not live on your plan".
- While it is chosen, the page shows a warning `Alert` above the content: "{language} isn't live on your plan" / "Readers don't see what you write in {language}. It's kept, and goes live again when your plan includes it.", with `UpgradeLinkButton` for the Owner. It stays until the language changes; it has no dismiss.

## Ownership across epics

| Control                                                                                                                             | Owner                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The switcher, its URL state, the not-live notice                                                                                    | This epic                                                                                                                                                                                                                                                                                                                               |
| The Pages tree's header                                                                                                             | #8393, built on the content lists' header, which carries the switcher                                                                                                                                                                                                                                                                   |
| Applying the list rules in the Pages tree (a language's pages; a missing once-per-language page opening its "no version yet" state) | This epic, once the tree exists                                                                                                                                                                                                                                                                                                         |
| The page, post, module and template editors' headers                                                                                | #8393 and #8394, built on `ContentEditorView`'s header, which carries the switcher                                                                                                                                                                                                                                                      |
| Per-language field editing and "not translated yet" inside any field, including alt text inside an image field and rich text        | This epic (the wrapper); #8392 and #8391 build the inner controls                                                                                                                                                                                                                                                                       |
| The Media screen's alt text (`#artboard-Media`)                                                                                     | #8392. The owner settled two layers: the image's own alt text in Media (the starting text for a new use, per language) and each use's own, which wins. The Media panel is not a content screen, so it switches its alt text's language inside the panel with the same "{language}: not translated yet" wording, and carries no switcher |
| "NL missing" in the Modules library, the module picker's library and the Pages tree                                                 | This epic, by changing the foundation's Languages cell in place; #8393 shows that cell on all three                                                                                                                                                                                                                                     |
| The preview frame showing the chosen language                                                                                       | #8393 (the frame opens the page's language path)                                                                                                                                                                                                                                                                                        |
| Cookie statements per language                                                                                                      | #8383 writes them; this epic shows "being added"                                                                                                                                                                                                                                                                                        |
| One page per kind per language; unique address within a language                                                                    | #8375's rules, run at publish by #8396                                                                                                                                                                                                                                                                                                  |
| Refusing a new translation at the content ceiling                                                                                   | #8396, in this epic's create-translation action                                                                                                                                                                                                                                                                                         |

## Element inventory

| Element                          | Board                                                                                                                           | Built as                                                           | States                                                                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Switcher trigger                 | `#artboard-Main`, `#artboard-PageEditor`, `#artboard-PostEditor`, `#artboard-Modules`, `#artboard-Pages`, `#artboard-PagePhone` | `Button` secondary `LG`, language name, `ICONS.CHEVRON_DOWN`       | closed, open, focused; hidden on a one-language site                                                                                   |
| Switcher menu                    | (not drawn)                                                                                                                     | Base UI `Menu`, `menuSurfaceVariants`, radio items                 | current (check), default, kept, not translated, in the trash, fields not translated                                                    |
| Not-live notice                  | (not drawn)                                                                                                                     | `Alert` `WARNING` with `UpgradeLinkButton`                         | Owner with upgrade, Editor without                                                                                                     |
| No-version card                  | (not drawn)                                                                                                                     | `Card` with body text and a primary `Button`                       | create, creating (`Spinner` in the button), in the trash (`TextLink` "Open Trash"), cookie statement being added, archived (no action) |
| "{language}: not translated yet" | `#artboard-PageEditor`, `#artboard-Media`                                                                                       | `Text variant="meta"` with a `TextLink`                            | one line per missing language                                                                                                          |
| Fallback line                    | (not drawn)                                                                                                                     | `Text variant="meta"`                                              | text, rich text as plain text                                                                                                          |
| Languages cell                   | `#artboard-Main`, `#artboard-Modules`, `#artboard-Pages`                                                                        | Text in `platform-muted`; "{language} missing" in `platform-warn`  | complete, missing; hidden on a one-language site                                                                                       |
| "Not translated" filter          | (not drawn)                                                                                                                     | A segment of the existing status `SegmentedControl` with its count | shown only for a non-default language                                                                                                  |
| Untranslated-destination line    | (not drawn)                                                                                                                     | `Text variant="meta"` under the reference field                    | one line per language                                                                                                                  |

## Copy

All in the five catalogues. English:

- "Language: {language}", "Default language", "Not translated yet", "In the trash", "{count, plural, one {# field not translated} other {# fields not translated}}"; "Kept, not live on your plan" and the language names are existing keys.
- "{language} isn't live on your plan", "Readers don't see what you write in {language}. It's kept, and goes live again when your plan includes it."
- "There's no {language} version yet.", "Readers who choose {language} don't see it.", "Create {language} version", "It starts as a copy of the {source} version and is saved as a draft.", "The {language} version is in the trash.", "Restore it from Trash to keep working on it.", "Open Trash", "The {language} cookie statement is being added.", "It appears here a few minutes after the language is added.", "Couldn't create the {language} version."
- "{language}: <link>not translated yet</link>", "Not translated yet. Readers see the {defaultLanguage} text: {text}"
- "Not translated {count}", "{language} missing", "No {type} in {language} yet.", "Everything is translated into {language}."
- "Not translated into {language}. {language} readers go to the {defaultLanguage} page."

## Accessibility

| Component                 | Requirements                                                                                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Switcher                  | Menu button pattern; the trigger names the current language; radio items with checked state; each description joined to its item's accessible name; Escape closes and returns focus                       |
| Language change           | Focus stays on the trigger; the page's `h1` and fields announce nothing extra; the `lang` attribute of each per-language input is the chosen language's tag, so a screen reader reads it in that language |
| "Not translated yet" link | A real link whose name includes the field label ("Dutch: not translated yet, Heading"); activating it moves focus to the field in that language                                                           |
| No-version card           | The card heading is an `h2`; the create button keeps focus while pending                                                                                                                                  |
| Not-live notice           | `Alert` with its title; no live region (it is page state)                                                                                                                                                 |
| Languages cell            | Missing languages are text, never colour alone                                                                                                                                                            |

## What stays out

- Machine translation and "copy from the default language" on a single field.
- Translating the platform's own interface (the platform's five catalogues already do).
- A state for a language that is added but not yet live; the Languages page has none today.
- Changing the stored shapes, the read layer, or which types are per document and which per value.
- Languages outside `LOCALE_ISO_CODES`.
