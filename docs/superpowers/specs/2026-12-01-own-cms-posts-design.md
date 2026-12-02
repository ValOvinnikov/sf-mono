# Own CMS: posts design

The design behind epic #8394, "an editor writes, schedules and sends a post". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the brief it implements is `docs/superpowers/specs/2026-12-01-own-content-editor-design.md`; the editor it builds on is `docs/superpowers/specs/2026-12-01-own-cms-editor-foundation-design.md`; the publish endpoint, side effects and worker reads it relies on are in `docs/superpowers/specs/2026-12-01-own-cms-read-path-design.md`.

The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. This epic builds from two of its boards: `#artboard-Main` (the Posts list) and `#artboard-PostEditor` (the post editor). The phone publish bar follows `#artboard-PagePhone`. Where a board's size, radius, type or colour differs from the platform standard, the standard wins, as the foundation design sets out; this page only adds the elements the foundation's inventory does not have.

## What this epic delivers

- Posts in the Content section of a Postgres site's sidebar, and the Posts list with its topic column, the Scheduled status and filter, and the Sample badge on starter content.
- A writing-first post editor: title and body in one column, a side panel of cards beside it, and the side panel as a second tab on phones.
- The author set for you: a new post is credited to the person its writer is on that site, asked once (#8623, #8624, #8625).
- Publish date and scheduling: a post dated ahead is Scheduled; its date can be moved, the schedule cancelled, or the post published at once.
- The summary on a Postgres site: generated after the first publish, written into the post's draft, reviewed and edited in the editor, written again on request, within the plan's monthly allowance.
- The newsletter on the post: send to subscribers when published, the send status and Send emails, and a test sent to the person editing; Growth only, locked on other plans.
- "Write your first post" back in the Get started card of a Postgres site.
- A flow spec: write a post, publish it, see it on the blog index.

A Sanity site is unchanged throughout: its Studio keeps the post schema, `SendTestAction`, `SummaryReviewBadge`, `SampleBadge` and the send-to-subscribers field, and the three Studio routes keep serving it until the cutover epic (#8397).

## Posts in the sidebar and the list

Board: `#artboard-Main`.

- **Sidebar.** Posts is the second item of the Content section, after Pages, linking to `/dashboard/content/posts` (`/tenants/{id}/content/posts` for an operator), with the existing `PEN` icon. It is one row in the foundation's section constant (`apps/platform/src/constants/content-editor.ts`), section `posts`, type `page_post`.
- **Header.** "Posts", "Everything on your blog, newest first.", and the primary "New post". The language switcher on the board is #8395's.
- **Filter.** All, Published, Drafts, Changed and Scheduled, each with its count. The board omits Changed; the foundation's filter has it, and a post can be Changed.
- **Columns.** Title, Status, Topic, Languages, Updated and the row menu. Topic is the post's topic title, read from the draft where there is one, else the published copy; "None yet" in `platform-muted` when it has none.
- **Sample.** A starter document (its id starts with `STARTER_DOCUMENT_ID_PREFIX`) carries a Sample badge after its title, in every content list and in its editor's header, as the Studio's `SampleBadge` does. The badge says nothing about edits: the Studio marks a starter document by its id alone, and removal of sample content (#8396) removes by id. Removing sample content is #8396's.
- **New post** creates a draft in the site's default language (the switcher, #8395, later picks the language) with the content model's defaults, which turn Send to subscribers on. Its author is the person the member is on this site ("The author of a post", below).
- **Duplicate** of a post clears its address, as for any document, and also its publish date and summary, which belong to the original. It keeps the author.

### Status of a post

| Status    | When                                                              | Badge                                  |
| --------- | ----------------------------------------------------------------- | -------------------------------------- |
| Draft     | A draft copy and no published copy                                | `neutral`, "Draft"                     |
| Scheduled | A published copy whose publish date is ahead, and no draft copy   | `scheduled` (new), "Scheduled · 4 Dec" |
| Published | A published copy whose publish date has passed, and no draft copy | `ok`, "Published"                      |
| Changed   | Both copies, whatever the date                                    | `warn`, "Changed"                      |

- A Changed post whose published copy is scheduled says so in the editor's Publishing card ("Goes live 4 Dec, 09:00."), not in the badge, so the list never shows two badges.
- `StatusBadge` gains a `scheduled` tone: `platform-surface-head` ground and `platform-brand-strong` text, the board's Scheduled pill. `neutral` would make Scheduled and Draft look the same.

### Data for the list

The foundation's list-rows function (#8403) returns the title, which copies exist and the update time, never a whole document. A post row also needs its live publish date (from the published copy only, since Scheduled is about what readers would see) and its topic reference (from the draft, else the published copy). The function gains named extra values per type, each a JSON path and the copy it is read from; the platform asks for `publishedAt` from the published copy and `topic._ref` from the current copy. Topic titles come from one more list-rows call over `blog_topic`; a site has few topics.

## The post editor

Board: `#artboard-PostEditor`.

### How it composes the form engine

The foundation's standard editor page (`ContentEditorView` with `ContentDocumentForm`) renders a document as one column of cards in description order. A post needs a different arrangement, not different fields, so the post editor reuses everything below the layout:

- **Form state.** The document, its problems, the change handler, autosave, Publish and "changed elsewhere" stay the foundation's. The form engine (#8412) keeps its state in a provider and hook in `content-document-form/`.
- **One field by path.** The form engine's `ContentField` renders a single field through the field-kind registry with its label, help, problem, hidden, read-only and lock rules, so a field behaves the same wherever it is placed; the page editor places fields the same way.
- **The post's layout.** `PostEditorView` (`components/features/content-editor/post-editor-view/`) places fields by name into the writing column and the side panel cards, and adds the two cards that are not plain fields (Summary, Newsletter).
- **The route.** The foundation's section map names each section's editor view (#8412); the `posts` section names `PostEditorView`, as `pages` names the page editor, and every other section keeps the standard view.
- **The header.** The foundation's header with "Edit post" as its title (the board's heading; the post's own title is the big input below it), its status badge and Sample badge, the save status, "Preview" (a secondary link to the platform's existing draft preview page, `adminRoutes.dashboardDraftPreviews()` and the operator's `tenantDraftPreviews`, opened in a new tab), More actions and Publish. The topbar breadcrumb reads Overview / Posts / {title}.

### Writing column

One `Card`, filling the space the side panel leaves.

| Element      | Field                         | Built as                                                                                                                               |
| ------------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Title        | `headingBlock.heading`        | A borderless input at the page-title size (24px, 600), labelled "Title" for screen readers; the board's 30px is off the platform scale |
| Introduction | `headingBlock.supportingText` | A borderless auto-growing textarea under the title, placeholder "Add an introduction", labelled "Introduction"                         |
| Address line | `slug`, `content`             | `Text variant="meta"`: the full web address in `font-platform-mono`, " · ", and "{n} min read"                                         |
| Body         | `content`                     | The article field of #8391 with its toolbar, at its reading width; locked "You can edit this here soon." until it lands                |

- The post's internal `title` (required, never shown to readers) is kept equal to the heading by the post editor on every change, so the list title, the address's "Generate from" source and the model's rule stay satisfied without a second title field. A post copied from Sanity whose `title` differs keeps it until its heading is edited.
- The introduction is not on the board. It is the excerpt readers see under the title, in post cards and in the newsletter email, so a writing-first editor keeps it beside the title.
- Reading time is `toReadingTimeMinutes(countBlockWords(content))` from `@shinefold/utils`, the helpers the site's transformer and the summary word count already use. The site counts words with GROQ by splitting on spaces, so the two may differ by a word on unusual spacing.

### Sections after the post

Every kind of page has a template, blog posts included, and a post holds its own sections after its template's. A post renders its article, then the blog post template's sections, then its own.

Under the writing column's card, two cards reuse the page editor's pieces (#8393):

| Card                     | Holds                                                                                                                                                                                 | Built as                                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| From the template        | The blog post template's hero and sections as Fixed rows, "Edit template: {title}", and "Each post's own title and body always come first. These sections follow them on every post." | The page editor's template sections card                                                                                                                                                    |
| Sections after this post | The post's own `modules`: sortable, each opening in place, "Add section" with the module picker                                                                                       | The page editor's module sections field, accepting only a post's modules (`module_postRelated` at most once, `module_postLatest`, `module_taxonomyList`, `module_cta`, `module_newsletter`) |

- Publish on a post uses the page editor's publish with sections: the post and its changed sections go live together, with the shared-change dialog for a section used on other pages. The post editor's empty-date and scheduling behaviour wraps it.
- A new post refers to the blog post template, set by the foundation's create action (#8393 adds that rule).
- A post with no template shows "This post has no template yet." in the first card.
- On phones both cards sit on the Post tab under the body.

### Side panel

A column of cards beside the writing column from `lg`; its narrow width is the board's.

| Card               | Holds                                                                                                                         | Notes                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publishing         | Publish date (`publishedAt`, the date and time field #8419), Address (`slug`, the address field #8424), Featured (`featured`) | Scheduling help and actions below                                                                                                                    |
| Organise           | Author (`author`), Topic (`topic`), Tags (`tags`), Cover image (`heroImage`)                                                  | Reference fields #8420; Author starts as the member's own person (below); cover image is the image field of #8392 with its media picker and alt text |
| Summary            | `postTakeaways`                                                                                                               | Its own card (below)                                                                                                                                 |
| Newsletter         | `sendToSubscribers` and the send status                                                                                       | Its own card (below)                                                                                                                                 |
| Search and sharing | `seo` (title, description, sharing image)                                                                                     | Starts folded, with the foundation's Show toggle                                                                                                     |
| Layout             | Heading alignment (`contentAlignment`, option tiles #8422)                                                                    | Starts folded. Not on the board; holds the post field the board does not draw                                                                        |

- Featured and Send to subscribers render as the engine's `BOOLEAN` switch in a `SettingRow`, not the board's checkboxes: component choice follows the platform standard.
- The post's sections sit under the writing column, not in the panel, because a section opens its form in place and needs the writing column's width (below).
- The post's `language` field is not shown; #8395 owns the language switcher.
- Field labels on the board replace the Studio's where both name the same field: "Publish date" (Studio "Published At"), "Address" ("Slug"), "Cover image" ("Hero Image"), "Send to subscribers when published". These go in the `contentModel.page_post` catalogue entries.

### Phone and tablet

- Below `lg` the two columns become tabs, "Post" and "Details", in the existing `ViewTabs` (`components/shared/view-tabs/`), sticky under the topbar. `ViewTabs` today knows only Edit and Preview; it gains the views and labels as props, Edit and Preview staying the default, rather than a second tab component.
- The foundation's publish bar sits at the foot of the screen on both tabs.
- A problem in the publish dialog that points at a side panel field switches to Details, opens its card if folded, and focuses the field.

## The author of a post

Not drawn on the canvas; built from the platform standard.

A post's author is a `person` document, the public byline: name, image, bio, role, social links and profile page. A person need not be anyone who signs in, so a guest writer or a former colleague can be an author, and `author` stays a required reference that any editor can change on any post. What this adds is the starting value: a new post is credited to the member who starts it.

### The link

- Each member of a site is linked to at most one person of that site: `memberships.author_person_id`, a nullable text column holding the person's document id (#8623).
- The link is on the membership and not in the person document, so no user id sits in content the public site reads, and one user can be a different person on each site.
- `getMemberAuthorPersonId(tenantId, userId)` reads the link as none while the person is in the trash or deleted, and as linked again once the person is restored. `setMemberAuthorPersonId(tenantId, userId, personId | null)` refuses an id that is not a person of that site.
- An operator has no membership of the site, so has no link: their new post starts with no author and nothing asks them.

### New post

- With a link, the create action sets the draft's `author` to that person.
- With no link, "New post" first opens a dialog, "Who are you on this site?", with "Posts you start are credited to this person. You can change the author on any post." under it (#8624). It lists the site's people as one radio group (name, and role where there is one), then a last option "Add me as" with a "Your name" input, prefilled with the account's name when it has one. "Continue" is primary; "Not now" is secondary, and Escape does the same.
- Choosing a person stores the link. "Add me as" creates a person with that name, publishes it at once, and stores the link; an empty name is refused with "Enter the name to show on your posts.". It is published at once because a post cannot be published while its author is only a draft.
- "Not now" creates the post with no author and stores nothing, so the next "New post" asks again.
- No post is published without an author, whatever was answered: the content model's required rule refuses Publish, the problem is listed as the foundation lists every problem (#8416), and Fix moves focus to Author.

### People

- In the People list the row of the signed-in member's own person carries a neutral "You" badge after its name (#8625).
- Every other person's row menu has "This is me", confirmed with "New posts you start will be credited to {name}."; the linked person's has "This is not me", confirmed with "New posts you start will ask who you are.".
- Changing or clearing the link changes new posts only. Posts already written keep their author.

## Publish date and scheduling

A post is live when its published copy's `publishedAt` has passed (`PUBLISHED_POST_FILTER`). The read path already carries everything after the publish: the platform's publish calls `/api/revalidate-content` (#8360), which schedules the purge of a future post and starts its newsletter claim (#8361), and the worker reads the post from the store when the time comes (#8359). This epic adds the editor's side.

- **Empty date.** The model requires `publishedAt`, but a new post has none. Publish fills an empty date with the current time in the form, flushes the save, then publishes, so "now" is never a validation problem. The field's hint reads "Leave empty to use the moment you publish."
- **A date ahead.** The Publish button reads "Schedule" (and "Scheduling…"), the field's hint reads "In the future, so it publishes then.", and success says "Scheduled for {date}." The badge turns Scheduled.
- **Moving the schedule.** Change the date and press Schedule again. The republish is an `update`; the endpoint schedules a purge for the new date and the newsletter and summary runs follow the post's current date, as on Sanity.
- **Publishing at once.** Under a date ahead, an `XS` ghost "Publish now instead" sets the date to the current time; Publish then puts the post live.
- **Cancelling the schedule.** For a Scheduled post the foundation's Unpublish (#8428) reads "Cancel schedule" and confirms with "Cancel the schedule for "{title}"?" / "It won't go live on {date}. It stays here as a draft." It removes the published copy as Unpublish does; the purge and newsletter runs find no published post and end without doing anything.
- **A Changed post with a scheduled published copy** shows "Goes live {date}." under the date in Publishing.
- Times are in the browser's time zone, named in the date field's hint (#8419).

## Summaries on a Postgres site

The read-path design left summary generation for a Postgres tenant to this epic, because the summary is written into the post's draft.

### The whole path

| Step                   | Sanity site (today)                                                 | Postgres site                                                                                                  |
| ---------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Trigger: first publish | `/api/revalidate` on `create` of a post calls `startSkimGeneration` | `/api/revalidate-content` on `create` of a post calls the same function                                        |
| Trigger: go-live       | Worker run calls `/api/generate-skim/scheduled`                     | The same run and route; the route resolves a Postgres tenant; the worker reads the date from the store (#8359) |
| Trigger: write again   | Manual route `/api/generate-skim?secret=` (ops only)                | The editor's "Write again" calls a new `POST /api/generate-skim/regenerate` on `apps/web`                      |
| Already has a summary? | `hasPostTakeaways` through the Sanity write client                  | The store's get of the post; `hasBlockText` on the draft's and the published copy's summary                    |
| Allowance              | `claimTakeawayGeneration` / `releaseTakeawayGeneration`             | Unchanged                                                                                                      |
| Body read              | `getPublishedPostBody` over Sanity                                  | The same loader over the store context (#8353)                                                                 |
| Generation             | `draftSummary` in `apps/web`                                        | Unchanged                                                                                                      |
| Draft write            | `saveSkimDraft` through the service's Sanity write client           | A `@shinefold/db` function called by `apps/web`                                                                |

**Which layer writes.** `@shinefold/service` may not import `@shinefold/db`, and the write is not a query, so it does not belong behind the service's document source. `apps/web` already owns the pipeline and may import `@shinefold/db`; it calls the database's summary write directly. `generatePostSkim` takes a writer for the tenant's source in place of a Sanity write context: the service's `saveSkimDraft` for Sanity, the database function for Postgres. The write gate's "no Sanity write credentials" refusal applies only to a Sanity site.

### The summary is saved apart from the rest of the draft

The foundation saves a whole draft at the revision the editor read, and refuses a stale one with "changed elsewhere". A summary arrives from the generator a few seconds after the first publish, usually while the person who published is still on the page. If the generator's write raised the revision, that person's next automatic save would be refused and "Someone saved this post" would open over a write they did not make.

So the summary has its own write and the rest of the draft never carries it:

- `setPostSummaryDraft(tenantId, postId, takeaways)` in the `content-documents` query domain replaces `postTakeaways` in the post's draft, creating the draft from the published copy when there is none (with its draft reference rows copied from the published ones), and sets `updated_at`. It leaves the revision and `updated_by` as they were. It refuses a document that is not a post or is in the trash.
- The foundation's save-draft function (#8404) takes a list of kept fields: for each, the stored value (from the draft, else the published copy) replaces the caller's. The platform's save action passes `postTakeaways` for `page_post` from a const in `apps/platform/src/constants/content-editor.ts`, so no editor screen can overwrite a summary by saving the post.
- Publish copies the whole stored draft, summary included: publishing approves the summary, as in the Studio. Discard changes drops it with the rest of the draft.
- The store design says the revision rises on every write. The summary write is the one exception, and it is safe because no other write carries the field.

### The Summary card

| State                    | When                                                                           | Shows                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before the first publish | No published copy                                                              | "A summary is written for you when you first publish." and "Write it yourself"                                                                                                                 |
| Waiting to go live       | Published, date ahead, no summary                                              | "A summary is written when this post goes live." and "Write it yourself"                                                                                                                       |
| Writing                  | Just published for the first time in this session, live, no summary yet        | `Spinner` and "Writing a summary…"; re-reads every 10 seconds for a minute, then falls to No summary                                                                                           |
| To review                | The draft's summary has a `generatedAt` that differs from the published copy's | `StatusBadge` `warn` "To review" in the card header; "A summary was written from this post. Check it before readers see it — publishing approves it."; Review, Write again; the allowance line |
| Has a summary            | Any other summary with text                                                    | "{n} words"; Edit, Write again; the allowance line                                                                                                                                             |
| No summary               | Live, no summary with text                                                     | "No summary yet."; Write one, Write it yourself; the allowance line                                                                                                                            |
| Archived site            | —                                                                              | The summary's word count, no buttons                                                                                                                                                           |

- **The allowance line** is "{left} of {total} left this month", from `countTakeawayGenerationsThisMonth` and the plan's `takeawaysPerMonth` (Free 5, Starter 20, Growth 100), the same numbers the Overview usage meter reads.
- **Review, Edit and Write it yourself** open the summary dialog: the summary's rich-text field (#8391's lighter variant with the summary's shape: paragraphs, bullet and numbered lists, bold and italic, no links), "{count} of 100 words" under it, Cancel and "Save summary". Over 100 words (`POST_SUMMARY_MAX_WORDS`) or 8 blocks (`POST_SUMMARY_MAX_BLOCKS`) the problem shows under the field and Save is refused. Saving writes through `setPostSummaryDraft`, keeping `generatedAt` and `model` when they exist, so an edited generated summary stays To review until the post is published. The dialog reads the stored summary when it opens, not the form's copy.
- **Write again and Write one** generate from the published post (`getPublishedPostBody`), not from unsaved or unpublished edits; the card says "Written from the published post." Write again on an existing summary is confirmed first, because it replaces the summary, hand edits included: "Write the summary again?" / "This replaces the current summary, including your edits, and uses 1 of the {left} left this month." The action calls `/api/generate-skim/regenerate` and waits for it; the button reads "Writing…" meanwhile.
- **Locks** (`isAriaDisabled` with the reason): a post that is not live ("Available once the post is live."), the month's allowance used ("You've used this month's {total} summaries. More on {date}.", the first of next month in UTC, `utcNextMonthStart`), an archived site.
- A generation refused or failed on the server says "Couldn't write a summary. Try again." and leaves the summary as it was.

### The regenerate route

`POST /api/generate-skim/regenerate` on `apps/web`:

- `Authorization: Bearer <SITE_CONFIG_REVALIDATE_SECRET>`, compared with `isSecretMatch`: the platform-to-site secret `/api/revalidate-site-config` and `/api/revalidate-content` already use. Same caller, same trust boundary, no new console variable.
- Body `{ tenantId, postId }`. A tenant that is unknown or not servable answers 404; a Sanity tenant 409 (its Studio has no Write again); a post with no published copy or a date ahead 409, before any allowance is claimed; a missing `ANTHROPIC_API_KEY` 503.
- Runs `generatePostSkim` whatever the post's current summary, and answers as the manual route does from the write gate on: 200 with the block count, 403 for a used allowance or an inactive site, 422 for a failed or over-long generation, 500 or 503 otherwise. `maxDuration` 80, as the go-live route; the platform waits up to 90 seconds.

## Newsletter

The Studio's send-to-subscribers field and "Send me a test" become one Newsletter card. What moves and what stays:

| Studio today                                                                                       | Post editor                                                      | Reused as is                                                           |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `GET /api/studio/newsletter-post/status`                                                           | A Server Action reading the same status                          | `readNewsletterPostSend`, `toNewsletterPostSendState`                  |
| `POST /api/studio/newsletter-post/send-now`                                                        | A Server Action                                                  | `startNewsletterPostSendNow`                                           |
| `POST /api/studio/newsletter-post/test-send` (post fields from the browser)                        | A Server Action that reads the post as last saved from the store | `sendNewsletterPostTest`, `toNewsletterPostEmail`, `takeTestEmailSend` |
| `resolveStudioCaller` (tenant by Sanity project id)                                                | `requireContentEditor` (#8411), plus the session email           | —                                                                      |
| `send-to-subscribers-field/` views and copy                                                        | The Newsletter card, its copy in the five catalogues             | —                                                                      |
| `use-newsletter-post-send-status.ts` (re-read every 10 s while sending, six reads after a publish) | The same rule in the card's hook                                 | `SEND_STATUS_REFRESH_MS` and `CLAIM_CHECKS_AFTER_PUBLISH` values       |

- The status the route builds (`outcome`, the send state, confirmed count, off cause, send-now eligibility) is built once in `server/newsletter-post-send/` and used by both the route and the action, rather than written twice.
- The three Studio routes, `resolveStudioCaller`, `studio-route-request.ts` and the Studio's field and action stay for Sanity sites, and go with the cutover epic.
- The test send's fields come from the stored post (draft, else published): `toNewsletterPostEmail({ ...post, coverImageUrl })`, the cover image URL from the asset row the hero image refers to (#8356). An asset URL that is relative (the starter placeholders, served from the site) is made absolute with the tenant's site URL; the test-send schema accepts only `https`.

### The Newsletter card

| State                   | Shows                                                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plan without Newsletter | `GrowthBadge` in the card header; the switch locked with "Emailing posts to subscribers comes with Growth."; `UpgradeLinkButton` "See plans"; "Send a test to me" locked with the same reason |
| No claim                | The switch, described "Emails this post to your {count} confirmed subscribers when it's first published. Later edits never send it again." ("your confirmed subscribers" at 0)                |
| Sending off             | The switch locked with the cause: site suspended, Newsletter off in Features, or emailing posts off in Subscribers                                                                            |
| Claim taken             | A read-only status replacing the switch: Emailed, Scheduled, Sending, checking, Not emailed with its reason and link, or failed part-way                                                      |
| Send emails offered     | "Send emails" under the status or switch; disabled with the first reason that applies; opens the confirm dialog                                                                               |
| Just published          | Re-reads every 10 seconds, six times, while the publish takes its claim; Send emails stays hidden meanwhile                                                                                   |
| Archived site           | Status only; switch and buttons locked with the archived notice                                                                                                                               |

- A post skipped because the plan lacked Newsletter shows "Not emailed — Newsletter wasn't on your plan when this was published." The Studio hides the field in that case; a locked card that says why is the brief's ask.
- "Send a test to me" (`Button` `SM`, secondary) flushes a pending save, then emails the post as last saved to the signed-in person through the platform account. Toasts: "Test sent to {email} — only you got it.", "You've sent the most tests for now. Try again at {time}.", "The test couldn't be sent. Try again in a minute." The limit (5 an hour, 20 a day per person) is the existing shared one.

## Get started

The provisioning design takes "Write your first post" out of a Postgres site's Get started card until a post editor exists (#8386). This epic puts it back:

- `getStartedFor` counts Pick a look, Set your voice and Write your first post for a Postgres site (three steps; there is no editor-invite step), done when `firstPostPublishedAt` is stamped, which the publish side effects do (#8361).
- The step's action is a "Write a post" button that creates a new post as Posts' New does and opens its editor. A link cannot do this: a GET that creates a draft would create one on every prefetch.

## Element inventory

The foundation's inventory covers the header, cards, fields, list table, dialogs, status badges and the phone publish bar. These are the elements this epic adds or places.

### Posts list (`#artboard-Main`)

| Element            | Board                                             | Built as                                                 |
| ------------------ | ------------------------------------------------- | -------------------------------------------------------- |
| Title, description | "Posts", "Everything on your blog, newest first." | `PageHeader`                                             |
| New post           | Primary button                                    | `PageHeader` action, the foundation's New                |
| Filter             | All 24, Published 18, Drafts 4, Scheduled 2       | `SegmentedControl` with counts; Changed added            |
| Search             | "Search" input                                    | The foundation's shared search                           |
| Title cell         | Link, 500; "Untitled" muted for an empty title    | `TextLink`; "Untitled post" in `platform-muted`          |
| Sample pill        | Yellow pill after the title                       | `StatusBadge` `brand`, "Sample"                          |
| Status cell        | Changed, Published, "Scheduled · 4 Dec", Draft    | `StatusBadge` `warn`, `ok`, `scheduled` (new), `neutral` |
| Topic cell         | Topic title; "None yet" faint                     | Cell text; "None yet" in `platform-muted`                |
| Languages, Updated | "EN · NL"; "Today, 14:02"                         | The foundation's (language names, `<time>`)              |
| Footer             | "Showing 5 of 24", "Trash (2)"                    | The foundation's footer                                  |
| Row menu           | Not drawn                                         | The foundation's Duplicate and Delete                    |

### Post editor (`#artboard-PostEditor`)

| Element                     | Board                                                              | Built as                                                                                      |
| --------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Breadcrumb                  | "Posts / Pricing, explained" above the title                       | The topbar breadcrumb: Overview / Posts / {title}                                             |
| Page title and badge        | "Edit post", Changed pill                                          | `PageHeader` title "Edit post"; status `StatusBadge`; Sample `StatusBadge` `brand`            |
| Save status                 | "Draft saved 14:02"                                                | The foundation's save status                                                                  |
| Language button             | "English ▾"                                                        | #8395's                                                                                       |
| Preview                     | Secondary button                                                   | `LinkButton` secondary, new tab, to the draft preview page                                    |
| More actions                | Being added to the board                                           | The foundation's menu: Delete, Unpublish ("Cancel schedule" when Scheduled), Discard changes  |
| Publish                     | Primary                                                            | The foundation's Publish; "Schedule" when the date is ahead                                   |
| Writing card                | 12px radius, 28/32 padding                                         | `Card`, its own padding                                                                       |
| Title input                 | 30px, 600, borderless                                              | Borderless input, `text-platform-24` 600, the platform focus ring                             |
| Introduction                | Not drawn                                                          | Borderless auto-growing textarea, `text-platform-15`, placeholder in `platform-faint`         |
| Address and reading time    | 13px muted "northwind.example/blog/pricing-explained · 6 min read" | `Text variant="meta"`, the address in `font-platform-mono`                                    |
| Formatting toolbar and body | Sticky toolbar; 16px body at reading width                         | #8391's article field                                                                         |
| Side cards                  | 12px radius; 14px 600 head                                         | `Card`, `Card.Header` (15px 650)                                                              |
| Publish date                | Text input "4 Dec 2026, 09:00" with help                           | #8419's date and time field; hints as above; "Publish now instead" `XS` ghost                 |
| Address                     | Text input                                                         | #8424's address field                                                                         |
| Featured                    | Checkbox                                                           | `Switch` in `SettingRow`                                                                      |
| Author, Topic               | Select-like buttons                                                | #8420's one-reference combobox                                                                |
| Tags                        | Chips with ×, "Add a tag"                                          | #8420's many-reference field                                                                  |
| Cover image                 | 72 × 48 thumbnail, "Choose"                                        | #8392's image field with the media picker and alt text                                        |
| Summary head                | "Summary" with "To review" pill                                    | `Card.Header` with `StatusBadge` `warn` in its actions                                        |
| Summary text                | 13px                                                               | `Text variant="muted"`                                                                        |
| Review, Write again         | 32px buttons side by side                                          | `Button` `SM` secondary, in a row that wraps                                                  |
| Allowance                   | "17 of 20 left this month", 12px muted                             | `Text variant="meta"`                                                                         |
| Send to subscribers         | Checkbox "Send to subscribers when published"                      | `Switch` in `SettingRow`, its description the audience line                                   |
| Send a test to me           | 32px button, fit to text                                           | `Button` `SM` secondary                                                                       |
| Search and sharing          | Head only, "Show" right                                            | Folded `Card`, the foundation's Show toggle (`XS` ghost)                                      |
| Layout                      | Not drawn                                                          | Folded `Card` like Search and sharing                                                         |
| Phone tabs                  | Not drawn                                                          | `ViewTabs` "Post" / "Details", sticky                                                         |
| Phone publish bar           | `#artboard-PagePhone`                                              | The foundation's                                                                              |
| Summary dialog              | Not drawn                                                          | `Dialog` (bottom sheet below `md`), rich-text field, meta word count, Cancel and Save summary |
| Send emails dialog          | Not drawn                                                          | `AlertDialogShell`, focus on Cancel                                                           |

### Author link (not drawn)

| Element             | Board     | Built as                                                               |
| ------------------- | --------- | ---------------------------------------------------------------------- |
| Author dialog       | Not drawn | `Dialog` in `author-link-dialog/`, heading "Who are you on this site?" |
| People options      | Not drawn | One radio group: each person's name, and role where there is one       |
| Add me as           | Not drawn | Last radio option with a "Your name" `Input`                           |
| Continue, Not now   | Not drawn | `Button` primary and secondary                                         |
| You                 | Not drawn | `StatusBadge` `neutral` after the person's name in the People list     |
| This is me / not me | Not drawn | Items in the People row menu, each confirmed with its message          |

## Accessibility

| Component       | Requirements                                                                                                                                                                |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title input     | Named "Title"; one `h1` stays "Edit post"                                                                                                                                   |
| Address line    | Plain text, not a live region                                                                                                                                               |
| Phone tabs      | Tabs pattern from `ViewTabs`; the active tab's panel is the only one shown                                                                                                  |
| Summary card    | "Writing a summary…" and a finished write announced in a polite live region; a locked button keeps focus with its reason                                                    |
| Summary dialog  | Labelled by its title; the word count is the field's description; focus to the field; Escape cancels; focus returns to the trigger                                          |
| Newsletter card | A status change announced politely; Send emails' confirm dialog focuses Cancel; a locked switch keeps its reason in `describedBy`                                           |
| Author dialog   | Named by its heading; focus moves to the first option; the options are one radio group; Escape closes it as "Not now" does; the empty-name error is the input's description |
| List            | The Scheduled badge's date is in its text; the Sample badge is text, not colour alone                                                                                       |

## What stays out

- The language switcher and post translations (#8395).
- The article field, its inserts and the summary's rich-text variant (#8391); the image field, media picker and upload (#8392).
- The page editor's preview frame, sections card and module picker (#8393); a post uses the platform's existing draft preview page.
- Removing sample content, the Editor role's limits, audit events and the lookup rules at publish, including `SLUG_UNIQUE_IN_LANGUAGE` for posts (#8396).
- Deleting the Studio routes, `resolveStudioCaller`, the Studio's newsletter field, `SendTestAction` and the badges (#8397).
