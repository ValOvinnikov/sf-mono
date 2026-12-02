# Own CMS: content model design

The design behind epic #8341, "the content model is ours". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the editor the model drives is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the store it validates against is `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`.

## What changes

The content model moves out of the Sanity schema in `packages/studio` into `@shinefold/config` as our own descriptions. A description says what a content type is: its fields, their kinds, defaults, visibility, rules, and how the type is localized and gated. It does not say how a field renders; the editor in `apps/platform` decides that.

Three things are built from the descriptions:

- the content types every layer reads, generated into `@shinefold/config` and identical to today's generated types;
- a validator for the rules that need only the document itself, in `@shinefold/config`;
- the editor's forms, in `apps/platform`.

The rules that look at other documents become `@shinefold/db` queries.

The Sanity schema is frozen while this epic runs and keeps driving the Studio until cutover. Nothing here changes what the Studio does.

## Where it lives

- `packages/config/src/content-model/` holds the format, the shared fields, every description, the validator and the generated types.
- It is exported through its own subpath, `@shinefold/config/content-model`, not the root barrel, so the public site never loads the descriptions. The generated types are re-exported from the root barrel, as the Sanity ones are today.
- The vocabulary of the format is key/value consts in `packages/config/src/constants/content-model.ts` (content type kinds, field kinds, document kinds, groups, displays, rule levels, module kinds, reference filters) and `packages/config/src/constants/content-rule.ts` (`CONTENT_RULE` for the rules that need no lookup and `CONTENT_LOOKUP_RULE` for the 17 that do).
- Descriptions are plain data built by pure functions. They import no React, no Sanity and no database. `@shinefold/config` still imports only `@shinefold/utils`.

Each family of descriptions has its own folder and its own registry file, all listed once in `content-model/registry.ts`, so describing one family never edits another family's files.

| Folder                                                    | Holds                                                                 |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `format/`                                                 | the description types, constructors, scope helpers                    |
| `built-in/`                                               | slug, image with crop and focal point, image asset reference          |
| `fields/`                                                 | shared fields and the Content and Appearance groups                   |
| `objects/`, `rich-text/`                                  | the 35 object types and the 5 rich-text types, with code and table    |
| `pages/`, `templates/`                                    | the 13 page types and the 9 template types                            |
| `modules/heroes/`, `modules/explainers/`                  | 3 hero and 7 explainer modules                                        |
| `modules/proof/`, `modules/conversion/`, `modules/posts/` | 4, 5 and 5 modules                                                    |
| `documents/`                                              | settings, taxonomy, people, blocks, links, redirects, migration state |
| `system/`                                                 | translation metadata and the image and file asset types               |
| `validate/`, `rules/`                                     | the validator and the rules that need no lookup                       |
| `generate/`, `generated/`                                 | the type generator and its output                                     |

## The description format

A content type has:

- `name` — the stored `_type`, unchanged (`module_stats`, `page_post`, `ctaButton`).
- `kind` — `DOCUMENT`, `OBJECT` or `RICH_TEXT`.
- For a document, `documentKind`: `SINGLETON` (the three settings), `ONE_PER_LANGUAGE` (home, the five indexes and the cookie statement), `MANY_PER_LANGUAGE` (landing, post, topic, tag, privacy and legal documents) or `SHARED` (everything else). The first three are the language-per-document shape: the document carries a `language` field and its translations are linked by a `translation.metadata` document.
- For a module, `moduleKind`: `HEROES`, `EXPLAINERS`, `PROOF`, `CONVERSION` or `POSTS`, which orders the module picker and the Modules list.
- `fields`, in order; optional `groups` and `fieldsets`.
- Optional `rules` on a document or object: the rules that check the whole value rather than one field (a topic or tag has a page; one page per language), whose problems sit at the value's root path.
- `preview` — the field paths a list shows as title and picture. How a subtitle is composed is the editor's.
- `rules` — for a rule the schema sets on the whole type rather than one field (the table's column warning, a page's one-per-language check). Only named, local and lookup rules; a built-in rule always belongs to a field.
- For an object, `isImage` when it is a named image type (`imageWithAlt`, `localizedImageWithAlt`, `bodyImage`): its `fields` are the ones beside the asset, focal point and crop, and `required` on a field of that type means an asset is set.

A field is built only through the `field.*` constructors, so a field written as a raw object fails type-check. A field has:

- `name` and `kind` (below).
- `group` — `CONTENT` or `APPEARANCE`, where the type uses groups.
- `fieldset` — the name of one of the type's fieldsets. A fieldset has a name, whether it starts collapsed, and an optional visibility condition.
- `isHidden` and `isReadOnly` — `true`, or a pure predicate over the scope `{ document, parent, value, context }`. A predicate covers every condition the schema has today: a sibling's value, the document's variant, the field's own value, and one setting of the tenant (whether pricing tiers may link to platform plans).
- `default` — a literal, or a pure function of the context for the one default that depends on the tenant (a redirect's language). A new document carries the defaults of its inline objects and of the named types its fields use, resolved through a type lookup passed in.
- `options` — the const whose values the field accepts (`BRAND_VARIANT`, `CURRENCY`), never a retyped list, and `display`: `DROPDOWN`, `RADIO`, `SEGMENTED` or `TILES`. The Studio builds the currency list from `Intl.supportedValuesOf('currency')` at run time; the model holds it as a `CURRENCY` const with the codes today's generated union lists, since a generated type cannot depend on the runtime.
- `rules` — each with a level, `ERROR` or `WARNING`.
- For a reference: `to` (type names), `filter` (a `REFERENCE_FILTER` code), `canCreate` and `isWeak`.
- For an array: `of`, its member types, inline or named.
- For a slug: `source`, the field it is generated from, and `urlPreview`, the page kind whose address it completes.
- `isCopiedToTranslation: false` for a field that a new translation does not copy (a page's template).

### Field kinds

| Kind        | Stored as                                        | Notes                                              |
| ----------- | ------------------------------------------------ | -------------------------------------------------- |
| `STRING`    | string                                           | one line; with `options`, a choice                 |
| `TEXT`      | string                                           | several lines, `rows`                              |
| `NUMBER`    | number                                           | the `integer` and `precision` rules                |
| `BOOLEAN`   | boolean                                          | displayed as a switch                              |
| `SLUG`      | `{ _type: 'slug', current }`                     |                                                    |
| `URL`       | string                                           | allowed schemes                                    |
| `DATETIME`  | ISO string                                       |                                                    |
| `REFERENCE` | `{ _type: 'reference', _ref }`                   |                                                    |
| `ARRAY`     | array, members carry `_key`                      |                                                    |
| `OBJECT`    | inline object                                    | for one-off shapes inside a type                   |
| `NAMED`     | an object of a named type                        | `layout`, `seo`, `imageWithAlt`                    |
| `IMAGE`     | asset reference, focal point, crop, `media`      | always carries a focal point                       |
| `CODE`      | `{ language, filename, code, highlightedLines }` | the article code block                             |
| `RICH_TEXT` | blocks                                           | one of the five rich-text types                    |
| `LOCALIZED` | `[{ _key, _type, language, value }]`             | wraps `STRING`, `TEXT`, `RICH_TEXT` or `REFERENCE` |

`LOCALIZED` is the value-per-language shape. Every localized field gets its value-wrapper type (`InternationalizedArrayStringValue`) and its array type (`InternationalizedArrayString`) from the generator, so no description declares them.

### Rich text

A `RICH_TEXT` type names its block styles, list types, decorators, annotations and embeds, whether it is one line, and its block limit. Rich text written on one field only (the post summary, a table cell) is a `RICH_TEXT` field whose `of` holds the same shape instead of a type name. The values are the `RICH_TEXT_STYLE`, `RICH_TEXT_LIST` and `RICH_TEXT_DECORATOR` consts, which keep Portable Text's own spelling. Today there are five: `articleText` (paragraph, three heading levels and quote; seven marks; links; image, code, aside, cookie list, expandable section and table), `expandableSectionText` (the same with H4 only and no expandable section or table), `listedText` (bold, italic, subscript, superscript, lists, links), `paragraphText` (as listed text without lists) and `headingText` (one line, the highlight mark). The table's cells are a one-line rich text with bold, italic and links.

### A worked example

`module_stats`. `titleField`, `brandVariantField`, `moduleHeadingBlockField`, `ctaButtonsField`, `alignmentFields` and `wideLayoutField` come from the shared fields.

```ts
export const statsModule = contentType({
  name: 'module_stats',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.PROOF,
  preview: { title: 'title' },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    field.array('stats', {
      of: [field.named('stat')],
      rules: [rule.required(), rule.min(STATS_MIN), rule.max(STATS_MAX)],
    }),
    field.localized('footnote', field.string(), {
      rules: [
        rule.maxLength(FOOTNOTE_MAX_LENGTH, { level: RULE_LEVEL.WARNING }),
      ],
    }),
    ctaButtonsField(),
    ...alignmentFields({ hasActions: true, alignsItems: true }),
    wideLayoutField(),
  ],
});
```

## How the Sanity schema maps onto it

| In the Sanity schema                                                                                                            | In the model                                                               |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `defineType({ type: 'document' })`                                                                                              | `kind: DOCUMENT` with a `documentKind`                                     |
| `defineType({ type: 'object' })`, image objects                                                                                 | `kind: OBJECT`                                                             |
| `defineType({ type: 'array', of: [block] })`                                                                                    | `kind: RICH_TEXT`                                                          |
| `name`                                                                                                                          | `name`, unchanged                                                          |
| `title`, `description`, option titles, rule messages                                                                            | catalogue keys in `apps/platform` (below); no copy in the model            |
| `icon`, `orderings`, `components`, desk structure, document actions and badges                                                  | not in the model; the editor's                                             |
| `preview.select`                                                                                                                | `preview` paths; `prepare` is the editor's                                 |
| `groups` and `group` (Content, Appearance)                                                                                      | `groups`, `group`                                                          |
| `fieldsets`, `options.collapsible`, a fieldset's `hidden`                                                                       | `fieldsets` with `isCollapsed` and a visibility predicate                  |
| `hidden` (36 conditions)                                                                                                        | `isHidden`: `true` or a predicate over the scope                           |
| `readOnly` (6)                                                                                                                  | `isReadOnly`                                                               |
| `initialValue` (61 written in place; the rest pass through factory parameters)                                                  | `default`                                                                  |
| `options.list` with `layout: 'radio' \| 'dropdown'`                                                                             | `options` (the const) and `display`                                        |
| `option-tiles-input` (tile fields)                                                                                              | `display: TILES`                                                           |
| `enabled-state-boolean-input`                                                                                                   | `BOOLEAN`, which is always a switch                                        |
| `landing-section-navigation-field`                                                                                              | a `BOOLEAN` whose siblings' `isHidden` reads it                            |
| `slug-url-preview`, `landing-slug-url-preview`                                                                                  | `SLUG` with `urlPreview`                                                   |
| `automatic-redirect-notice-input`                                                                                               | `isReadOnly` on an automatic redirect's language, source and destination   |
| `requirement-warning-input`, `entitlement-gates`                                                                                | gating read from `MODULE_PACK_BY_TYPE` and `CAPABILITY_BY_MODULE_TYPE`     |
| `translation-link-input`, `localization-notice-input`, `single-language-input`, `language-switcher-field`                       | editor behaviour from `documentKind` and `LOCALIZED`; nothing in the model |
| `send-to-subscribers-field`                                                                                                     | a plain `BOOLEAN`; the send action is the post editor's                    |
| `@sanity/document-internationalization`                                                                                         | `documentKind` plus the `language` field and `translation.metadata`        |
| `options.documentInternationalization.exclude`                                                                                  | `isCopiedToTranslation: false`                                             |
| `sanity-plugin-internationalized-array`                                                                                         | `LOCALIZED`                                                                |
| `reference` `to`, `options.filter`, `disableNew`, `_weak`                                                                       | `to`, `filter` (code), `canCreate`, `isWeak`                               |
| the four reference filters (published post, entitled module, one page per translation group, another page in the same language) | `REFERENCE_FILTER` codes; their queries ship with the reference picker     |
| `array` `of`, `options.insertMenu.groups`                                                                                       | `of`; the picker groups by `moduleKind`                                    |
| `@sanity/code-input` `code`                                                                                                     | `CODE`                                                                     |
| `@sanity/table` `table` > `row` > `cell`                                                                                        | the named `table` object with inline `row` and `cell`                      |
| `orderRankField` (landing pages)                                                                                                | a hidden `STRING` named `orderRank`                                        |
| `options.hotspot`                                                                                                               | implied by `IMAGE`                                                         |
| `rule.required/min/max/unique/integer/precision/uri`                                                                            | built-in rules of the same names                                           |
| `rule.custom` with a validator from `validation/`                                                                               | a named rule (tables below)                                                |
| `rule.custom` written inline in a schema file (about 40)                                                                        | a local rule: a pure predicate and a code, beside its description          |
| `.warning()`, `.error()`                                                                                                        | `level`                                                                    |
| desk `mode: 'singleton'`, `onePerLanguage`, `byLanguage`                                                                        | `documentKind`                                                             |
| `module-kinds.ts` groups                                                                                                        | `moduleKind`                                                               |

## Editor labels

The model holds no copy. `apps/platform` keeps all its copy in `apps/platform/src/i18n/messages/<locale>.json`, and the model's labels join them under one `contentModel` namespace, keyed by names the model already has:

- `contentModel.<type>.title` and `contentModel.<type>.<fieldPath>.label | help` for types and fields;
- `contentModel.options.<CONST>.<VALUE>` for a choice;
- `contentModel.<type>.<fieldPath>.<RULE_CODE>`, falling back to `contentModel.rules.<RULE_CODE>`, for a problem.

The English text comes from today's titles, descriptions and messages in `packages/studio`. The catalogue entries are added with the editor's form engine, the first code to read them.

## The type generator

`packages/config/scripts/gen-content-types.ts` runs the pure generator in `content-model/generate/` over the registry and writes `content-model/generated/content-types.ts`. `packages/config` gains a `typegen` script that runs it, so the root `pnpm typegen` regenerates both outputs while the Studio's typegen still runs. A test in `packages/config` fails when the committed file differs from what the generator writes, so drift fails `pnpm verify` without a CI-only step.

The output matches what Sanity's typegen writes today:

- One exported type per content type, named from `name` with its first letter raised (`module_stats` → `Module_stats`, `ctaButton` → `CtaButton`, `translation.metadata` → `TranslationMetadata`, `sanity.imageAsset` → `SanityImageAsset`).
- Documents carry `_id`, `_type`, `_createdAt`, `_updatedAt` and `_rev`; objects carry `_type`. Every field is optional. Array members are intersected with `{ _key: string }`.
- A reference is `{ _ref, _type: 'reference', _weak?, [internalGroqTypeReferenceTo]?: '<target>' }`, exported as `<Target>Reference`. `packages/service`'s GROQ builder and `packages/config/src/types/page-module.ts` read reference targets through that symbol, so its key must stay the same one.
- `AllSanitySchemaTypes` is the union of every generated type, as `packages/service/src/sanity/query/query.ts`, `packages/config/src/constants/module.ts` and `apps/web/src/utils/revalidate-tags/revalidate-tags.ts` read it.
- Image fields keep `media?: unknown`, which the media plugin adds today.

### Compatibility

The baseline is `packages/config/src/sanity/generated/types.ts`. The generator also writes a type-only check that, for every name both files export, asserts the model type covers the baseline type: every baseline field is present, equally optional and covered in turn, while anything the model adds beside it — a field, a union member, a type — passes. Mutual assignability would let a missing optional field through, so the check compares field by field. The generated file declares its own `internalGroqTypeReferenceTo`, and the check reads it as the baseline's symbol. A difference fails `pnpm type-check`.

When every family is described, the root barrel and the starter content read the generated types from the model instead of the baseline, the symbol is declared in the generated file, and the baseline is left to the Studio until cutover. `MediaFolder`, `MediaFolderReference` and `MediaTag` come from the media plugin and are read by nothing, so they are not described and leave the union; every other name in the baseline is covered.

## Validation

A problem is `{ path, level, code, params }`. The path is the Sanity-style path the Studio reports today (`['modules', { _key }]`), so the editor can link a problem to its field. A code is a `CONTENT_RULE` or `CONTENT_LOOKUP_RULE` value, and the level is the one the description gives the rule; the copy is the catalogue's. Where one rule has several cases (a landing page's parent is itself, in another language, or too deep), the case is a param.

Rules read the tenant's settings from a context passed in, never from module state. The context is `{ defaultLanguage, liveLanguages, entitledModulePacks, enabledCapabilities, canLinkPlatformPlans }`, the values `buildStudioConfig` receives today. Four validator folders that hold those values as module-level setters become fields of this context.

As in the Studio, a hidden field is still validated, and an array's members and a named object's fields are validated where they sit.

### Rules that need no lookup

`validateContentDocument(document, context)` in `content-model/validate/` walks a document against its description and runs the built-in rules, the named rules below and each type's local rules; the same check runs on a single value of a named object or rich-text type. An array member whose `_type` its field does not declare is a problem, as the Studio's starter-content test treats it. The validator returns every problem; a warning never blocks.

### Rules that look at other documents

Each is a function in `packages/db/src/queries/content-rules/`, takes a `tenantId` and the document being checked, and returns problems as `{ path, code, params }`; the level comes from the description that names the code. They read `content_documents` through the content store's read functions and never another tenant's rows. Like the Studio, most read the draft copy where one exists and the published copy otherwise; the ones marked "published" read only published copies. Tenants hold few documents of any one type, so a rule lists a type's documents and filters them in memory rather than querying inside the JSON. `content-rules` also exports a map from each lookup code to its function, so the publish path runs the codes a description names.

A database failure throws. The Studio's fail-safe, which let a failed fetch pass, does not carry over; what publish does with a check that could not run is decided with the publish flow.

### Where today's 46 validator folders go

| `validation/` folder                           | Kind           | New home                                                                                                            |
| ---------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `validate-array-type-at-most-once`             | rule           | config rule `ARRAY_TYPE_AT_MOST_ONCE`                                                                               |
| `validate-default-language-filled`             | rule           | config rule `DEFAULT_LANGUAGE_FILLED`                                                                               |
| `validate-default-language-blocks-filled`      | rule           | config rule `DEFAULT_LANGUAGE_FILLED` (blocks)                                                                      |
| `validate-default-language-block-text-filled`  | rule           | config rule `DEFAULT_LANGUAGE_FILLED` (block text)                                                                  |
| `validate-embed-url`                           | rule           | config rule `EMBED_URL`                                                                                             |
| `validate-image-alt-filled`                    | rule           | config rule `IMAGE_ALT_FILLED`                                                                                      |
| `validate-image-has-asset`                     | rule           | built-in `required` on an `IMAGE`, which means an asset is set                                                      |
| `validate-landing-slug`                        | rule           | config rule `LANDING_SLUG`                                                                                          |
| `validate-legal-document-slug`                 | rule           | config rule `LEGAL_DOCUMENT_SLUG`                                                                                   |
| `validate-localized-max-length`                | rule           | built-in `maxLength`, applied to each language's value                                                              |
| `validate-max-words`                           | rule           | config rule `MAX_WORDS`                                                                                             |
| `validate-modules-entitled`                    | rule           | config rule `MODULES_ENTITLED`                                                                                      |
| `validate-pricing-compare-at-above-amount`     | rule           | config rule `PRICING_COMPARE_AT_ABOVE_AMOUNT`                                                                       |
| `validate-pricing-price-periods-unique`        | rule           | config rule `PRICING_PRICE_PERIODS_UNIQUE`                                                                          |
| `validate-pricing-single-highlighted-tier`     | rule           | config rule `PRICING_SINGLE_HIGHLIGHTED_TIER`                                                                       |
| `validate-pricing-tier-plan-interval-required` | rule           | config rule `PRICING_TIER_PLAN_INTERVAL_REQUIRED`                                                                   |
| `validate-pricing-tier-price-label-required`   | rule           | config rule `PRICING_TIER_PRICE_LABEL_REQUIRED`                                                                     |
| `validate-table-column-count`                  | rule           | config rule `TABLE_COLUMN_COUNT`                                                                                    |
| `validate-timeline-horizontal-item-cap`        | rule           | config rule `TIMELINE_HORIZONTAL_ITEM_CAP`                                                                          |
| `validate-timeline-marker-required`            | rule           | config rule `TIMELINE_MARKER_REQUIRED`                                                                              |
| `default-language-entry-value`                 | helper         | config: reading one language's value of a `LOCALIZED` field                                                         |
| `default-language-value`                       | helper         | config: the same, for strings                                                                                       |
| `default-language-block-text`                  | helper         | config: the same, for blocks as plain text                                                                          |
| `localized-string-values`                      | helper         | config: every language's string values                                                                              |
| `module-path`                                  | helper         | config validator: a problem's path for an array member                                                              |
| `is-pricing-tier-linked`                       | helper         | config: private to the two pricing-tier rules                                                                       |
| `default-language`                             | tenant setting | context `defaultLanguage`                                                                                           |
| `live-languages`                               | tenant setting | context `liveLanguages`                                                                                             |
| `entitled-module-packs`                        | tenant setting | context `entitledModulePacks`                                                                                       |
| `platform-plan-links`                          | tenant setting | context `canLinkPlatformPlans`                                                                                      |
| `get-drafts-client`                            | lookup helper  | db: reading a document's draft-or-published copy                                                                    |
| `default-language-page-field`                  | lookup helper  | db: one field of a page's default-language translation                                                              |
| `validate-one-per-language`                    | lookup rule    | db `ONE_PER_LANGUAGE`                                                                                               |
| `validate-slug-unique-in-language`             | lookup rule    | db `SLUG_UNIQUE_IN_LANGUAGE`                                                                                        |
| `validate-landing-slug-unique-among-siblings`  | lookup rule    | db `LANDING_SLUG_UNIQUE_AMONG_SIBLINGS`                                                                             |
| `validate-landing-parent`                      | lookup rule    | db `LANDING_PARENT` (cycle, language, depth)                                                                        |
| `validate-setting-matches-default-language`    | lookup rule    | db `SETTING_MATCHES_DEFAULT_LANGUAGE`                                                                               |
| `validate-template-matches-default-language`   | lookup rule    | db `TEMPLATE_MATCHES_DEFAULT_LANGUAGE`                                                                              |
| `validate-unique-legal-page-kind`              | lookup rule    | db `UNIQUE_LEGAL_PAGE_KIND` (published)                                                                             |
| `validate-unique-taxonomy-reference`           | lookup rule    | db `UNIQUE_TAXONOMY_REFERENCE`                                                                                      |
| `validate-has-page`                            | lookup rule    | db `TERM_HAS_PAGE`, through the references table                                                                    |
| `validate-redirect-chain`                      | 2 lookup rules | db `REDIRECT_SOURCE_NOT_CHAINED`, `REDIRECT_DESTINATION_NOT_CHAINED`                                                |
| `validate-redirect-page`                       | 3 lookup rules | db `REDIRECT_DESTINATION_PUBLISHED`, `REDIRECT_SOURCE_NOT_SHADOWED`, `AUTOMATIC_REDIRECT_UNCHANGED` (all published) |
| `validate-newest-featured-has-candidate`       | lookup rule    | db `NEWEST_FEATURED_HAS_CANDIDATE`                                                                                  |
| `validate-pinned-post-translated`              | lookup rule    | db `PINNED_POST_TRANSLATED`                                                                                         |
| `validate-taxonomy-list-matches-kind`          | lookup rule    | db `TAXONOMY_LIST_MATCHES_KIND`                                                                                     |

The `link` document's address rule, written inline in the Studio, is the named rule `LINK_ADDRESS` (`rules/link-address/`), so the link dialog can check a single address with `checkLinkAddress` and get the same problem the document reports; its `reason` param is `MISSING` or `INVALID`.

That is 20 rules and 6 helpers that need no lookup, 4 tenant settings, 2 lookup helpers, and 17 lookup rules in 14 folders. The two GROQ helpers in `schema-types/queries/` (`landing-parent-chain`, `published-page-at-path`) become db helpers beside the rules that use them.

## What stays out

- Every component: field inputs, tiles' pictures, previews' subtitles, icons, the desk, document actions and badges. They belong to the editor.
- Writing redirects when a landing page moves (`document-actions/apply-landing-redirects`): part of publishing.
- The reference filters' candidate queries: part of the reference picker.
- Copy: the platform's catalogues.
- Removing `packages/studio`, the baseline types and the Sanity typegen: cutover.
- GROQ query result types: there are none today; the baseline holds schema types only.
