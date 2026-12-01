# Own CMS: media design

The design behind epic #8392, "an editor uploads and reuses images". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the table it writes is in `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`; how the site renders what it stores is in `docs/superpowers/specs/2026-12-01-own-cms-read-path-design.md`; the routes, form engine, save model, trash and element inventory it builds on are in `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from three boards: `#artboard-Media` (the whole board), `#artboard-PostEditor` (the cover image chooser and the article's image block with Focal point and Replace) and `#artboard-ArticleDialogs` (the image deleted from Media). The Trash row of kind Image is on `#artboard-SiteParts`. Layout, elements, states and copy come from the boards; sizes, radii, type, colours and component choice come from the foundation design's inventory and `platform-ui-practices`, which win where a board differs.

## What this epic delivers

- Upload to our Vercel Blob store, from the browser straight to storage, with the type, size and storage checks made on the server.
- A Media page: a grid with search, sort and upload (button and drag-and-drop), and a detail panel per image.
- A focal-point control with wide, square and tall crop previews, in the Media panel and on each image field.
- Alt text per language, kept on the image field, with the image's own alt text in Media as the starting value for a new use.
- "Used on", Replace, and Delete to the shared trash, refused while the image is in use.
- A media picker: the same grid in a dialog, with upload in place, opened by every image field and by the article editor's image insert (#8391).
- Storage counted against the plan's allowance, with a per-upload size limit, a warning near the limit and a refusal at it.
- The image fields the foundation shipped locked are unlocked.

The epic is done when People, Reusable blocks and every image field the editor shows are fully editable on a Postgres site, an image can be uploaded, positioned, described, chosen, replaced and deleted, and storage is counted per plan.

## Who sees what

| Viewer                    | Media page and picker | Upload, alt text, focal point, Replace | Delete to trash | Delete forever |
| ------------------------- | --------------------- | -------------------------------------- | --------------- | -------------- |
| Owner                     | Yes                   | Yes                                    | Yes             | Yes            |
| Operator viewing the site | Yes                   | Yes                                    | Yes             | Yes            |
| Editor                    | Yes                   | Yes                                    | Yes             | No             |
| Reader                    | No (404)              | —                                      | —               | —              |

Every Media action calls `requireContentEditor(tenantId)` (#8411) and refuses an archived site with `REFUSED` and the archived reason, as the foundation's actions do. A Sanity site has no Media item and its media routes answer 404.

## Where things are stored

### The asset row

`content_assets` (#8346) holds one row per file. Beside the store design's columns it carries these six, which #8346 adds:

| Column       | Type                                                | Why                                                                           |
| ------------ | --------------------------------------------------- | ----------------------------------------------------------------------------- |
| `alt_text`   | `jsonb`, nullable, language → text                  | The image's own description per language, the starting alt text for a new use |
| `focal_x`    | `real`, nullable, 0–1                               | The image's own focal point, used by every field that sets none               |
| `focal_y`    | `real`, nullable, 0–1                               |                                                                               |
| `updated_at` | timestamp, not null, default now                    | Changes when the file is replaced; the share-image URL and caches key on it   |
| `deleted_at` | timestamp, nullable                                 | The trash, as on `content_documents`                                          |
| `deleted_by` | nullable foreign key to `users`, set null on delete | "By {name}" in Trash                                                          |

Assets are not documents. They have no draft and published copies, no revision and no `_type` of their own, and making them documents would put every image into the document list queries, the list rows, the reference picker's candidates and the content version's document set. They share only the trash: a trashed asset has `deleted_at` set, Trash lists documents and assets together, and the same expiry removes both.

### On the image field, inside the document

| Value       | Stored as                                                                         |
| ----------- | --------------------------------------------------------------------------------- |
| The image   | `asset: { _type: 'reference', _ref: <content_assets.id> }`, as today              |
| Focal point | `hotspot: { x, y, width: 1, height: 1 }`, only when this use sets its own         |
| Alt text    | `alt`: a string, or per language (`InternationalizedArrayString`) where localized |
| Crop        | Never written; the store's editor has no crop (read-path design)                  |

`width: 1` and `height: 1` are written beside `x` and `y` because `toSanityImage` drops a hotspot without them.

### Focal point: the image's, unless the use sets its own

The board draws the focal point in two places: on the image in Media, and on one use of it in a post ("Focal point" on the image block). Both are kept:

- **The image's focal point** (Media) is `focal_x`, `focal_y`. Every field that uses the image and sets none follows it, so moving it in Media moves it on every page at once.
- **A use's own focal point** (the field's "Focal point" button) is the field's `hotspot`. It wins over the image's. "Use the image's focal point" removes it.
- With neither, the centre is used, as today.

The fallback is resolved in the read layer: the synthetic `sanity.imageAsset` document gains the asset's focal point, `sanityImageAssetFragment` projects it, and `toSanityImage` fills a missing hotspot from it. `next/image`'s `object-position` (#8363) and the share-image route (#8364) then read one resolved hotspot and need no change of their own.

### Alt text: the image's, copied into a new use

Alt text describes an image in its context, and the content model's `IMAGE_ALT_FILLED` rule checks the field's own value without any lookup. So alt text stays on the field, and the image's alt text in Media is its starting value:

- Choosing an image into a field fills each of the field's empty alt-text languages from the image's alt text.
- Changing the alt text in Media changes no existing use and nothing on the site; it raises no content version.
- The field's alt text is edited on the field through the form engine's per-language handling, so it edits whichever language the editor's switcher (#8395) has chosen; before that, the default language's.
- The Media panel is not a content screen and carries no language switcher: its alt text switches language inside the panel, with the same "{language}: not translated yet" wording the per-language fields use.

## Uploading

### Why the browser uploads straight to storage

A request to a Vercel Function carries at most 4.5 MB. The brand upload sends the file through a Server Action as `FormData`, which works because a logo is capped at 4 MB (`apps/platform/src/utils/brand-asset-limits/brand-asset-limits.ts`) and the action's body limit is raised to 6 MB for its framing (`apps/platform/next.config.ts`). A content image can be a 10 MB photograph, so it cannot travel through a function. The browser uploads it straight to Blob with `upload()` from `@vercel/blob/client`, which also reports progress for the "Uploading… 62%" tile.

### The steps

1. **The browser checks the file** for a quick refusal (type by its reported media type, size against the per-upload limit, and size against what is left of the allowance). This is a convenience; the server decides.
2. **A client token is issued** by a new route handler, `apps/platform/src/app/api/content/media-upload/route.ts`, through `handleUpload`. Its `onBeforeGenerateToken` runs `requireContentEditor` for the tenant in the client payload, refuses an archived site, refuses when the declared size exceeds the per-upload limit or what is left of the allowance, and returns `allowedContentTypes` (the six accepted types), `maximumSizeInBytes` (the plan's per-upload limit), `addRandomSuffix: true` and a pathname under `tenants/<tenantId>/media/`. `onUploadCompleted` is not used: it is a webhook that cannot reach a local machine, and the next step does its job.
3. **The browser uploads** to Blob with progress.
4. **The browser calls a Server Action** with the blob's URL. The action re-runs the gate, checks that the URL's pathname is under this tenant's media prefix in our store, downloads the file and decides:
   - the real type by its bytes (`image-size`, through `readImageUpload`), never the reported type;
   - the real size against the per-upload limit and the allowance;
   - an SVG is sanitised (`sanitizeSvgMarkup`) and the clean bytes are written in place of the upload; one that does not survive sanitising is refused;
   - width and height from the file (`image-size`; an SVG's from its root size or `viewBox`);
   - a raster image's blur placeholder with `sharp`: resized to fit 16 px, encoded as WebP, kept as a `data:` URL (well under 1 KB);
   - the row is written with the URL, media type, size, width, height, blur placeholder, original filename (from the client, trimmed to the last path segment and 200 characters) and `created_by`.
     A refused file is deleted from Blob with `deleteBlobBestEffort` and the refusal is returned.

The raw file is public in Blob between steps 3 and 4. That is accepted: Blob serves it from its own origin with the media type it was given, which the token limited to images, and an unrecorded file is removed by the daily sweep.

### Libraries

| Need                        | Library                                          | Where                                                     |
| --------------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| Client upload with progress | `@vercel/blob/client` (`upload`, `handleUpload`) | Already a platform dependency (`@vercel/blob`)            |
| Real type and dimensions    | `image-size`                                     | Already a platform dependency                             |
| SVG sanitising              | `dompurify` with `jsdom-commonjs`                | Already a platform dependency                             |
| Blur placeholder            | `sharp`                                          | New in `apps/platform` (#8364 adds it to `apps/web` only) |

`sharp` runs only in the record action, on one file at a time, with its input-pixel limit set to the dimension limit below, so a decompression bomb is refused before it is decoded.

### What is reused and what stays brand-only

| Existing                                                                                                                     | In this epic                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `server/uploads/read-image-upload.ts` (`readImageUpload`)                                                                    | Generalised to take any `Blob` (a `File` is one), so the record action passes the downloaded file                                             |
| The two `IMAGE_FORMAT_BY_DETECTED_TYPE` maps (`validate-brand-asset.ts`, `validate-email-logo.ts`)                           | A third would be needed, so one shared map moves to `server/uploads/image-format.ts`, and each validator keeps its own list of accepted types |
| `server/site-config/sanitize-svg-markup.ts`                                                                                  | Moves to `server/uploads/`, its second consumer                                                                                               |
| `server/blob/delete-blob-best-effort.ts`, `read-uploaded-file.ts`'s token check                                              | Reused as they are                                                                                                                            |
| `constants/upload.ts` (`UPLOAD_REFUSAL`)                                                                                     | Gains `MEDIA_TYPE_UNSUPPORTED`, `STORAGE_FULL`, `UPLOAD_NOT_OURS`                                                                             |
| `server/uploads/upload-error.ts` (`TUploadFailure`)                                                                          | Reused for every media refusal                                                                                                                |
| `testing/blob/fixtures.ts`                                                                                                   | Reused, with a fake for `head` and the download                                                                                               |
| `next.config.ts` `images.remotePatterns` for Blob                                                                            | Already allows the Blob host, so thumbnails use `next/image`                                                                                  |
| Brand kinds, favicon squareness, `DIMENSION_BOUNDS_PX`, `brand-asset-store.ts`, the 4 MB `FormData` path, `AssetUploadField` | Stay brand-only: a single staged slot saved by a settings page, not a library                                                                 |

### Accepted files

| Rule            | Value                                                     |
| --------------- | --------------------------------------------------------- |
| Types           | JPEG, PNG, WebP, AVIF, GIF, SVG                           |
| Largest side    | 8,000 px; smallest 1 px                                   |
| Size per upload | The plan's per-upload limit (owner decision, below)       |
| Several at once | Up to 20 files per drop or pick, uploaded three at a time |

HEIC is refused: browsers cannot show it. A phone's photo picker hands the browser a JPEG.

## Storage allowance

The owner decided that media storage is capped per plan and each upload has a size limit. These are the working values, provisional: the owner confirms them before the public plan comparison shows them.

| Plan    | Storage allowance | Per upload |
| ------- | ----------------- | ---------- |
| Free    | 500 MB            | 10 MB      |
| Starter | 5 GB              | 10 MB      |
| Growth  | 20 GB             | 10 MB      |

- The values are two new fields of `TPlanEntitlements` in `packages/db/src/constants/tenant.ts`, `mediaStorageBytes` and `mediaUploadBytes`, so `resolveTenantEntitlements` carries them onto every tenant row's `entitlements` with no other change. No entitlement grant raises them in this epic.
- **Used** is the sum of `size_bytes` over the tenant's asset rows whose file is in our Blob store, trashed ones included (a trashed file still occupies storage until it expires). The starter placeholder images are served from the site's own static paths, not stored per tenant, so they do not count.
- **Near the limit** is the existing `USAGE_NEAR_PERCENT` (80%), through `toUsageSummary`; the bar takes `usageMeterTone`.
- **At the limit** an upload whose size would pass the allowance is refused, in the browser before it starts and on the server at the token and again at recording. Two uploads racing can pass the allowance by at most one file; that is accepted.
- **A downgrade** leaves every stored image in place and on the site; uploads are refused until enough is deleted.
- The allowance shows on Media (the storage bar) and on the Usage page as a fourth meter.

## Replace

Replace keeps the image's id and swaps its file. Every field refers to the image by `{ _ref: <id> }`, and the read path resolves the URL from the row, so every page that uses the image shows the new file with no document written.

1. The new file goes through the same upload steps, with the per-upload limit and the allowance counted as if the old file were already gone.
2. One statement updates the row's URL, media type, size, width, height, blur placeholder, original filename and `updated_at`, keeps its alt text and focal point, and raises the tenant's `content_version`.
3. The old file is deleted with `deleteBlobBestEffort`.
4. The site is told: for each document whose published copy uses the image, the platform calls `/api/revalidate-content` (#8360) with `operation: update` and that copy as both `before` and `after`, through the helper the publish ticket adds (#8416). The same helper runs when the image's focal point moves.

Vercel Image Optimization caches by source URL, and every upload has a new Blob URL, so no stale resized copy is served. The share-image route's URL (#8364) carries a version of the file (`updated_at`), since the read-path design assumed a file never changes under its id.

## "Used on" and delete

- **Used on** lists every document whose draft or published copy refers to the image, from `content_references` (#8345): `collectReferenceIds` already records an image's `{ _ref }` like any reference. Trashed documents are left out. Each is a link to its editor where its section exists, else its title alone, joined with the locale's list format. "Not used yet." when there are none.
- **Delete** moves the image to the trash. It is offered only when nothing uses it: an image in use shows Delete as `isAriaDisabled` with the reason "In use on {count} pages, so it can't be deleted." (the board's copy, with an ICU plural). The server checks again and refuses.
- An image used only by a trashed document can be deleted. Restoring that document then shows the field's "This image was deleted from Media." state (ArticleDialogs), with Choose and Remove.
- **The site and a trashed image.** A trashed image leaves the read path's asset set, so a field still pointing at it renders as an image with no file, as any missing asset does today.
- **Trash** lists the image with kind Image, its filename as the title, who deleted it and the days left. Restore clears `deleted_at`. Delete forever and Empty trash delete the row and then the file with `deleteBlobBestEffort`.
- **Expiry** is the foundation's daily sweep (#8410): it also deletes images trashed more than 30 days ago, row first, then the file. The worker gains the Blob token for this.
- **Unrecorded files.** The same sweep lists the files under `tenants/*/media/` older than a day with no row and deletes them, so an upload abandoned between steps 3 and 4 never stays.

## Starter placeholder images

The starter content and QA seeds record the two placeholder images as asset rows whose `url` is `/starter-images/placeholder-logo.svg` or `/starter-images/placeholder-illustration.svg` (#8348, #8362). In Media they are ordinary images: they show in the grid with their filename, take alt text and a focal point, list where they are used, can be replaced (the row then points at the uploaded file; the static file is untouched) and deleted when unused. They never count toward storage, and deleting one forever deletes only its row.

## The Media page

Route `/dashboard/content/media` (and `/tenants/{tenantId}/content/media`), under the content layouts of #8411. The sidebar's Content section gains Media in its fixed place, after Templates and before Navigation, with `ICONS.CAMERA`. The section is a page, not a content-model section: `content-editor.ts`'s section map gains a `media` entry with no document types.

- **Header:** `PageHeader` "Media", "Images you can use anywhere on your site.", and a primary "Upload" (`ICONS.UPLOAD`) that opens the file chooser for several files.
- **Storage:** a `Card` under the header with "Storage", "{used} of {allowance}", the `UsageMeter`, and, near the limit, "Nearly full." in `platform-warn` with "See plans" (`UpgradeLinkButton`); at the limit "Storage full. Delete images you don't use, or move to a bigger plan." in `platform-bad`. An operator sees no "See plans", since upgrading is the owner's.
- **Toolbar:** a search box over filenames and alt text, and a sort `Select` (Newest first, Oldest first, Name, Largest first), both in the URL (`?search=`, `?sort=`), as the foundation's list keeps its filters.
- **Grid:** tiles in an auto-filling grid (about 132 px wide per tile from the board). The first tile is the upload drop zone, dashed `platform-control-line`, "Drop images here" and "Up to {size} each". Each image tile is a link (`?image=<id>`) with a square thumbnail through `next/image` (cover, at the image's focal point, its blur placeholder) and the filename, truncated with the full name as the accessible name. The open image's tile takes `SELECTED_CHOICE_CLASSES`. Sixty tiles per page with `Pagination` and "Showing {from}–{to} of {total}".
- **Drag and drop:** dropping files anywhere on the grid uploads them; while files are dragged over, the drop tile and the grid take the selected tint and "Drop to upload". The page outside the grid ignores drops so a stray drop never opens the file in the tab.
- **Uploading tiles:** each file in flight shows a tile at the grid's start with its filename, "Uploading… {percent}%" and a progress bar (`Meter` with `platform-brand`), then "Processing…" while the server records it, then becomes an ordinary tile. A refused or failed file shows its tile in `platform-bad-weak` with the reason and a "Dismiss" `XS` ghost button; the reasons are the refusal codes' catalogue lines.
- **Empty:** "No images yet." and "Upload one to use it anywhere on your site.", with the drop tile still shown. Empty after a search: "No images match "{search}"."
- **Loading:** `PageSkeleton` from `loading.tsx`; the grid's fallback is a `Skeleton` of twelve tiles.

### The detail panel

Board: the right-hand "Image details" card. It is a `Card` beside the grid from `lg`, titled by the filename (`Card.Header`, truncated), shown when `?image=` names an image. Its sections, top to bottom:

| Section      | Elements                                                                                                         | Built by            |
| ------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------- |
| Focal point  | The image with the draggable point; hint "Drag the point to what must stay in view when the image is cropped."   | The focal ticket    |
| How it crops | Wide, Square and Tall previews with their labels                                                                 | The focal ticket    |
| Alt text     | "Alt text · {language}", the input, and the other live languages' state                                          | The alt-text ticket |
| Facts        | `DetailList`: Size "{width} × {height} · {size}" (an SVG: "SVG · {size}"); Uploaded "{date}, by {name}"; Used on | Grid, then Used on  |
| Actions      | "Replace" (secondary), "Delete" (`DANGER`), and the in-use reason under them                                     | Replace, Delete     |
| Save status  | "Saving…", "Saved {time}", "Couldn't save" with Retry, in `Card.Header` actions                                  | The alt-text ticket |

The panel saves by itself, as a draft does: alt text on leaving the field, the focal point one second after the point stops moving. There is no Save button on the board, and neither change is destructive. The save status is the foundation's `SaveStatus` (#8415), moved to `components/features/content-editor/save-status/` as its second consumer.

### Phones (below `lg` for the panel, below `md` for the rest)

- The grid keeps auto-filling tiles: two columns at 390 px, the upload tile first. The Upload button stays in the header.
- Opening an image shows the panel alone, full width, with a "Back to Media" `BackLink` above it; the grid is not rendered. Back returns to the grid at the same scroll position and search.
- The focal point is dragged with a finger; the previews sit under the image in one row.
- Replace and Delete share the width, 44 px tall.
- The storage card stacks its text above the bar.

## The focal-point control

`FocalPointControl` in `components/features/content-editor/fields/focal-point-control/`, used by the Media panel and by the image field's dialog.

- The image at its natural ratio, up to the panel's width and a set height, with the point drawn at `(x, y)`: a ring of `platform-surface` with a `platform-highlight` fill and a `platform-text` outline, so it shows on light and dark images.
- **Pointer:** pressing anywhere on the image moves the point there; dragging moves it; the cursor is a crosshair.
- **Keyboard:** the point is a focusable `button` with `aria-roledescription` "focal point" and `aria-valuetext` "{x}% from the left, {y}% from the top". Arrow keys move it 1%, Shift with an arrow 10%, Home centres it. It never leaves the image.
- **Previews:** Wide (16:9), Square (1:1) and Tall (4:5), each the same image with `object-fit: cover` and `object-position` at the point, exactly as `next/image` renders it on the site (#8363). They update while the point moves. They are decorative to a screen reader; the value text says where the point is.
- **States:** no focal point set (the point at the centre, hint unchanged), set, saving, read-only (archived site: the point shows, nothing moves), an SVG (works the same).
- On an image field the control opens in a `Dialog` titled "Focal point for this use", with "Use the image's focal point" (shown when the use has its own) and "Done". The dialog starts from the use's own point or else the image's.

## The image field and the media picker

The foundation renders `IMAGE` fields locked (`content-document-form/field-kinds/image.tsx`, #8412). This epic replaces that file.

### The image field

Board: `#artboard-PostEditor` (Cover image; the article image block) and `#artboard-ArticleDialogs` (the deleted image).

| State                 | Shows                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Empty                 | An empty thumbnail frame and "Choose"                                                                                                |
| Chosen                | The thumbnail at the field's focal point, the filename and size, "Replace" (opens the picker), "Focal point", "Remove" when optional |
| Alt text              | Under the image, "Alt text" (`FormField`, the field's help from the catalogue); for a localized field, the default language's value  |
| The image was deleted | `platform-bad-weak` box: "This image was deleted from Media. Choose another or remove it." with "Choose" and "Remove"                |
| Problem               | The field's problem under it, as every field (an empty required image, empty alt text)                                               |
| Read-only, locked     | The foundation's read-only and locked looks                                                                                          |

- "Replace" on a field chooses another image for this use; it never changes the file. Replacing the file is Media's Replace.
- Choosing an image writes `{ _type, asset: { _ref } }`, keeps an existing alt text, fills empty alt-text languages from the image's alt text, and drops any `hotspot` the previous image had.
- The field reads its images' filename, size, URL, focal point and blur placeholder through a Server Action over the asset ids in the document, called once when the editor opens; an id it does not return (deleted or trashed) is the "deleted" state.
- The article's image insert (#8391) renders this same field inside its block.

### The picker

- The Media grid in a `Dialog` titled "Choose an image", with search, sort and the upload tile; a just-uploaded image is chosen on its own. Choosing a tile and "Choose" (primary) closes the dialog and fills the field; double-click or Enter on a tile does the same. "Cancel" closes it.
- The storage card is not shown; an upload refused for storage says so in its tile with "See plans" for the owner.
- The shared `Dialog` today is the `AlertDialogShell` at `max-w-md`. The picker needs a wide mode: from `md` a centred dialog up to the settings width (`max-w-3xl`) and 80% of the viewport's height with the grid scrolling inside; below `md` a bottom sheet the height of the screen less the top gutter, with the footer buttons stacked. The mode is added to `Dialog` (and its shell), not built beside it; the page editor's module picker (#8393) uses the same wide size.
- The grid loads when the picker first opens, with the shared `Spinner`, and keeps its result while the editor stays open.

## Element inventory

The foundation's colour and size tables apply. These are the elements this epic adds.

### Colours

| Board value               | Used for                                      | Token                                                                       |
| ------------------------- | --------------------------------------------- | --------------------------------------------------------------------------- |
| `#eef0f3`                 | Empty thumbnail; meter track                  | `platform-line-2` (thumbnail ground); the meter's own track                 |
| `#d9dde4`                 | A loaded thumbnail's stand-in                 | The image itself; `platform-line` frame                                     |
| `#878f9d` dashed          | The drop tile                                 | `platform-control-line`                                                     |
| `#12141a` 2px frame       | The open image's tile; the chosen image block | `SELECTED_CHOICE_CLASSES`                                                   |
| `#9a3d0b`                 | The bar near the limit; "Nearly full."        | `usageMeterTone` (warn); `platform-warn`                                    |
| `#ffc233` with white ring | The focal point                               | `platform-highlight` fill, `platform-surface` ring, `platform-text` outline |
| `#7a8394` / `#c5cad3`     | A disabled Delete                             | `Button` `isAriaDisabled`                                                   |

### Sizes and shapes

| Element               | Board                               | Built as                                                                           | Wins            |
| --------------------- | ----------------------------------- | ---------------------------------------------------------------------------------- | --------------- |
| Grid tile             | 10px radius, 6px padding, 12px text | `rounded-platform-control`, `platform-line` border, `Text variant="meta"` filename | Platform        |
| Thumbnail             | 84px tall, 6px radius               | Square, `rounded-platform-control`                                                 | Platform        |
| Drop tile             | 118px min, 12.5px                   | The tile's size, dashed `platform-control-line`, `Text variant="meta"`             | Platform        |
| Uploading bar         | 4px, near-black                     | `Meter`, `platform-brand` indicator                                                | Platform        |
| Detail panel          | 320–380px card, 12px radius         | `Card`, `rounded-platform`, beside the grid from `lg`                              | Platform        |
| Panel title           | 14px 600                            | `Card.Header` title                                                                | Platform        |
| Field label           | 12.5px 500                          | `FormField` label                                                                  | Platform        |
| Focal point image     | 168px tall, 8px radius              | Up to the panel width, `rounded-platform-control`                                  | Platform        |
| Focal point marker    | 22px, 3px white ring                | 24px, 44px touch target around it on phones                                        | Board, sized up |
| Crop previews         | 44, 56, 72px tall; 11.5px labels    | 16:9, 1:1, 4:5 boxes sharing the width; `Text variant="meta"`                      | Board ratios    |
| Facts                 | `dl`, 12.5px                        | `DetailList`                                                                       | Platform        |
| Replace, Delete       | 36px buttons                        | `Button` secondary and `DANGER`                                                    | Platform        |
| Storage card          | 12px radius, 8px bar                | `Card` and `UsageMeter`                                                            | Platform        |
| Cover image thumbnail | 72 × 48, 6px radius                 | 3:2 thumbnail, `rounded-platform-control`                                          | Board ratio     |
| Choose                | 32px button                         | `Button` `SM`                                                                      | Platform        |
| Image block buttons   | 28px                                | `Button` `XS`                                                                      | Board           |

## Copy

All copy lives in the five catalogues under `contentEditor.media`, `contentEditor.focalPoint`, `contentEditor.imageField` and `contentEditor.mediaPicker`; refusal codes map to catalogue keys with a `satisfies Record<TUploadRefusal, string>` map. Each ticket lists its strings in English.

## Accessibility

| Component       | Requirements                                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Grid            | A list of links named by filename; the open one `aria-current="true"`; the drop tile is also a button that opens the file chooser      |
| Upload progress | A polite live region announces "{filename} uploaded" and each refusal; each tile's progress is a labelled `Meter`                      |
| Detail panel    | `aside` named "Image details" only beside the grid; alone on a phone it is the page's main content under the `h1`                      |
| Focal point     | Focusable, arrow keys, `aria-valuetext` naming its place; the previews `aria-hidden`                                                   |
| Delete in use   | `isAriaDisabled` with the reason linked as its description                                                                             |
| Picker          | `Dialog` with focus on the search box; the grid is a radio group of images; Enter chooses                                              |
| Image field     | The thumbnail's `alt` is the field's alt text or empty; Choose, Replace, Focal point and Remove name the field ("Replace cover image") |

## Cost

| Item                          | Volume                                                                                                  | Price (Vercel, to confirm on the bill)                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Blob storage                  | At most the sum of allowances; realistically a few hundred MB per active site                           | About $0.023 per GB-month beyond the plan's included storage |
| Blob writes                   | One upload, one SVG rewrite, one delete per file                                                        | Simple and advanced operations, cents per thousand           |
| Blob data transfer            | Thumbnails and site images are served through Image Optimization, which reads each source once per size | Per GB beyond the included transfer                          |
| Image Optimization (platform) | Media thumbnails, a few sizes per image                                                                 | Per transformation beyond the included allowance             |
| Image Optimization (site)     | #8363's cost line: one transformation per image and width, cached at the edge                           | As above                                                     |
| Record action                 | One function run per upload, downloading the file and running `sharp` once                              | Seconds of compute per upload                                |
| Daily sweep                   | One Blob list over the media prefix and the deletes it finds, in the existing cron                      | A handful of list operations a day                           |

Storage and delivery move from Sanity's CDN, which cost nothing per tenant on a free project, to our Vercel bill. The allowances bound the worst case: a Growth site at its 20 GB cap costs under half a dollar a month to store.

## What stays out

- Folders and tags in Media, edge trimming and crop (brief: not in the first release).
- Files that are not images (PDFs, video).
- Raising a tenant's storage with an operator grant.
- Per-language images (the brief keeps alt text per language; the file is shared).
- The content editor's language switcher (#8395); image fields follow it through the form engine, and the Media panel keeps its own language lines.
- Deleting a tenant's files when the tenant is deprovisioned (the brand and email logos have the same gap today).
