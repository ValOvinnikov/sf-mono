---
title: Posts
status: built
layers: [studio, service, ui, web, db, platform-app]
code:
  - packages/studio/src/schema-types/documents/pages/post/**
  - packages/service/src/features/pages/post/**
  - packages/service/src/features/entities/posts/**
  - packages/service/src/shared/expressions/post/**
  - packages/service/src/shared/fragments/post/**
  - packages/service/src/shared/transformers/post/**
  - packages/service/src/shared/localization/published-posts-in-locale/**
  - apps/web/src/app/*/*/blog/*/page.tsx
  - apps/web/src/components/pages/blog-post-page/**
  - apps/web/src/components/features/post/**
  - apps/web/src/server/post/**
  - apps/web/src/metadata/post-metadata/**
  - apps/web/src/utils/build-blog-posting-schema/**
  - apps/web/src/utils/build-post-publish-paths/**
  - apps/web/src/server/revalidate/derive-revalidate-paths/**
  - apps/platform/src/server/content/link-author-action.ts
  - apps/platform/src/server/content/load-author-prompt.ts
  - apps/platform/src/server/content/load-person-link.ts
  - apps/platform/src/server/content/member-author-fields.ts
  - apps/platform/src/server/content/publish-new-person.ts
  - apps/platform/src/components/features/content-editor/author-link-dialog/**
  - apps/platform/src/components/features/content-editor/person-link-menu-item/**
epics: [2682, 1880]
---

# Posts

## What it does

A post is an article written in the Studio: a heading and lead, an optional hero image, a rich-text body, an author, one topic, up to six tags and a publish date. Each post renders at `/blog/{slug}` with a byline, reading time, share and bookmark actions, a table of contents for longer pieces, tag chips, and its template's and its own modules below the article. A post has no hero module: its heading, hero image, article and sections render in that order, and a hero still present in its data is ignored. Posts with a future publish date stay hidden everywhere until that date passes. A draft with no author previews without the byline, and one with no content previews with an empty body.

## Surfaces and routes

- **Public** — `/blog/{slug}` (`BlogPostPage`). Posts also feed the listing modules on every other page, the site and tag RSS feeds, the sitemap, and the [bookmarks](./bookmarks.md) page.
- **Studio** — Pages → Blog → Post Page, listed by language. Each post is a translated document; translations of one post are linked through `translation.metadata`.
- **Platform** — for a site whose content is in Postgres, Content → Posts lists every post with its status (Scheduled for one dated ahead), topic, languages and last update, starts a new post in the site's default language and duplicates one without its address, publish date or summary ([content-editor](./content-editor.md#the-list)). A post opens in the writing-first post editor: title, introduction, address and reading time, and body in one column, its details in a side panel, and the two as Post and Details tabs on phones; on desktop the actions stay in view while the writing column and the details column each scroll on their own ([content-editor](./content-editor.md#the-post-editor)). Under the body the post shows its template's sections as fixed rows ("From the template", or "This post has no template yet."), then "Sections after this post": its own sections, opened and added in place from the modules a post accepts, which Publish (or Schedule) publishes with the post ([content-editor](./content-editor.md#publishing-a-page-with-its-sections)). Saving a post keeps the stored summary. A post dated ahead is scheduled from its editor: Publish reads "Schedule", a post published with no date is dated the moment it goes live, "Publish now instead" moves the date to now, and More actions' "Cancel schedule" turns it back into a draft that never goes live or emails subscribers ([content-editor](./content-editor.md#scheduling-a-post)). A new post is credited to the member who starts it: with a linked person (below) "New post" sets the draft's `author` to that person, and the Author field stays editable. A member with no link is first asked "Who are you on this site?" (`AuthorLinkDialog`): one radio group of the site's people (name, and role where it has one) and a last "Add me as" option with a "Your name" input prefilled with the account's name. "Continue" calls `linkAuthorAction`, which stores the link to the chosen person, or creates a person with that name, publishes it at once (a post cannot be published while its author is only a draft) and links that one; an empty name is refused with "Enter the name to show on your posts." and creates nothing. "Not now" and Escape create the post with no author and store nothing, so the next "New post" asks again; the post's Publish is then refused by the required rule, and Fix moves focus to Author. An operator has no membership, so is never asked and starts posts with no author. Duplicate keeps the copied post's author. In Content → People the linked person's row carries a neutral "You" badge; every other row's menu offers "This is me", which moves the link there ("New posts you start will be credited to {name}."), and the linked row's menu offers "This is not me", which clears it ("New posts you start will ask who you are."). Both call `linkAuthorAction`, with `personId: null` to clear; posts already written keep their author. A linked person moved to the trash loses the badge and the next "New post" asks again. An operator sees neither the badge nor the two items (`loadPersonLink`).

## Data

- `page_post` fields: `language`, `title` (internal), `slug`, `headingBlock` (the public title is `heading`, the lead/excerpt is `supportingText`), `contentAlignment`, `heroImage` (`imageWithAlt`, optional), `content` (`articleText`, required), `featured` (boolean), `author` (→ `person`, required), `topic` (→ `blog_topic`, required), `tags` (→ `blog_tag`, at most 6, unique), `modules` (references), `publishedAt` (required datetime), `postTakeaways` (optional) and `seo`.
- A post may use an optional `template_post`: its modules render after the article, then the post's own. The page never renders a template hero; the post title is the page's only `<h1>`. Its `modules[]` accepts `module_postRelated` (at most one), `module_postLatest`, `module_taxonomyList`, `module_cta` and `module_newsletter`.
- Derived in GROQ or the transformer: reading time from a word count of the body's text blocks, and `translations` for the language switcher.
- `postTakeaways.summary` is the post's short rich-text summary; one with no text is treated as none (see [skim-pipeline](./skim-pipeline.md)).
- Neon: `bookmarks` rows reference posts by Sanity id; deleting or unpublishing a post removes them through the revalidation webhook.
- Neon: `memberships.author_person_id` links a site member to the `person` document that is them on that site, so a new post can be credited to whoever starts it. The link lives on the membership, never in the person document, so no user id reaches content the public site reads, and one user can be a different person on each site. `queries.memberships.getMemberAuthorPersonId(tenantId, userId)` reads it as none while the person is in the trash or deleted, and as linked again once the person is restored; `setMemberAuthorPersonId(tenantId, userId, personId | null)` refuses (`DB_NOT_FOUND`) an id that is not a live person of that site, or a user who is not its member, and stores nothing. An operator has no membership, so has no link.
- **Caching** — the detail loader is tagged `page_post` plus the tags of every type it dereferences (`author`, `topic`, `tag`, `link` and the page types a link can target). Publishing a post purges `page_post`, `posts`, `author`, `topic` and `tag`, then purges resolved paths precisely: the post, the home page, the blog index and its pages, and every topic and tag page of the tenant with their pagination, in every live language. The precise purge needs the post to be currently published; when it is deleted, unpublished or dated in the future, the lookup finds nothing and the webhook purges every page of that tenant instead, including the post's own path ([rendering-and-caching](./rendering-and-caching.md)). Routes declare `revalidate = 86400` as a backstop.

## Configuration

- Editors write, schedule, feature and translate posts in the Studio. Posts are not plan-gated.
- `featured` feeds the "newest featured" source of `module_heroBlog` and `module_postFeatured` (see [heroes](./heroes.md), [post-modules](./post-modules.md)).
- Bookmark buttons appear only when the tenant has the bookmarks capability (see [plans-and-entitlements](./plans-and-entitlements.md)).
- Fixed article strings (reading time, aside labels, Summary card) are catalogue keys, not [Voice](./voice.md) fields.

## Constraints and invariants

- **Publish filter** — every post query that renders or lists posts applies `publishedAt <= now()` (`PUBLISHED_POST_FILTER`) and, for listings, the request language (`publishedPostsInLocale`). The one exception is the uncached publish-date read (`getPostPublishedAt`), which resolves a post scheduled for later so its purge can be scheduled. A scheduled post is absent from listings, feeds and the sitemap, and its URL 404s. When the date passes, the scheduled-post purge below puts the post on its pages; without it (a failed enqueue or purge) the post appears as cached fetches and routes expire (86400s).
- **Scheduled-post purge** — `apps/worker` accepts a signed `POST /api/scheduled-post-purge` (`{ tenantId, postId, publishedAt }`, signed with `WORKER_NEWSLETTER_ENQUEUE_SECRET`), refuses a publish time more than 60 seconds past (`SCHEDULED_POST_GRACE_MS`), and starts a `purgeScheduledPost` Workflow run that sleeps until `publishedAt`, re-reading the post at least daily — from the content store's published copy for a site whose content is in Postgres, from Sanity otherwise (`readTenantContent`). At that time, if the published post still carries that `publishedAt`, it calls web's `POST /api/revalidate/scheduled-post` (`{ tenantId, postId }`, enqueue-signed with `SANITY_REVALIDATE_SECRET`) once — at once, with no sleep, for a date that passed within that grace window while web's enqueue was in flight; a post re-dated, unpublished or deleted meanwhile ends the run with no purge, since a re-dated post's republish enqueues its own run. The run holds a Workflow hook named for the tenant, post and publish time, so a repeated enqueue for the same date ends at once. A run that still fails after its retries logs `scheduled_post_purge.run_failed`; a 408, 425 or 429 from web is retried (at its `Retry-After` when sent), and any other 4xx fails it at once. Cost: one sleeping run per scheduled post. The summary go-live run (`generateScheduledPostSkim`, [skim pipeline](./skim-pipeline.md#triggers)) shares this run's route handling, sleep-and-recheck loop, hook and web call (`runAtScheduledPostDate`, `startScheduledPostRun`, `postScheduledPostToWeb`). Web enqueues it from the revalidate webhook and serves the purge route ([rendering and caching](./rendering-and-caching.md)).
- A slug is unique within its language; the same slug may be reused across languages. A post that does not exist in the request language 404s, with no fallback to another language.
- A post's topic is its single primary classification; its breadcrumb is Home → topic → post (the topic step is dropped when the topic has no page in that language). A post whose topic document is gone still renders, with no topic eyebrow, topic crumb or card topic. Tags with no page in that language are left out of the footer chips.
- The post's title comes from `headingBlock.heading` everywhere it appears (article, cards, metadata, JSON-LD); `title` is never shown.
- The body renders with a table-of-contents rail only when it has enough `h2` headings (`MIN_H2_HEADINGS_FOR_RAIL`).
- The Summary button shows only when the post has a summary with text (see [reading-experience](./reading-experience.md)).
- A renamed slug does not purge the page at the old URL; it expires through the route backstop.
- The detail page fetches the post once (`getPostPage`, `React.cache`) and every part (article, breadcrumbs, JSON-LD) reads the same cached result.

## Dependencies

- Layers: `studio`, `service` (`service.pages.post.v1`, `service.entities.posts.v1`), `ui` (`Article`, `Prose`), `web`, `db` (bookmark cleanup).
- Features: [page-types](./page-types.md), [people](./people.md), [topics-and-tags](./topics-and-tags.md), [rich-text](./rich-text.md), [reading-experience](./reading-experience.md), [skim-pipeline](./skim-pipeline.md), [post-modules](./post-modules.md), [bookmarks](./bookmarks.md), [seo-and-feeds](./seo-and-feeds.md), [rendering-and-caching](./rendering-and-caching.md), [languages](./languages.md).
- Env vars: none of its own; the webhook needs `SANITY_REVALIDATE_SECRET` (see [rendering-and-caching](./rendering-and-caching.md)).

## Entry points

- `packages/studio/src/schema-types/documents/pages/post/post.ts`
- `packages/service/src/features/pages/post/adaptor/detail-page/query.ts`, `transformer.ts`
- `packages/service/src/shared/expressions/post/published-post.ts`
- `packages/service/src/shared/fragments/post/post.ts`, `transformers/post/to-post-card.ts`
- `apps/web/src/components/pages/blog-post-page/blog-post-page.tsx`
- `apps/web/src/components/features/post/post-article/post-article.tsx`
- `apps/web/src/server/revalidate/derive-revalidate-paths/derive-revalidate-paths.ts`, `apps/web/src/utils/build-post-publish-paths/build-post-publish-paths.ts`
- `apps/platform/src/server/content/link-author-action.ts`, `load-author-prompt.ts`, `load-person-link.ts`, `member-author-fields.ts`; `apps/platform/src/components/features/content-editor/author-link-dialog/author-link-dialog.tsx`, `person-link-menu-item/person-link-menu-item.tsx`

## Tests and stories

- Service: `packages/service/src/features/pages/post/**/*.test.ts`, `features/entities/posts/**/*.test.ts`, `post-count.test.ts`, `word-count.test.ts`, `published-posts-in-locale.test.ts`, `post-link.test.ts`, `to-post-card.test.ts`.
- Web: `blog-post-page.test.tsx`, `blog-post-module-renderer.test.tsx`, `post-article.test.tsx`, `post-breadcrumbs.test.tsx`, `blog-posting-schema.test.tsx`, `bookmark-button-gate.test.tsx`, `get-post-page.test.ts`, `build-post-metadata.test.ts`, `build-post-publish-paths.test.ts`, `derive-revalidate-paths.test.ts`.
- Platform: `create-content-document-action.test.ts`, `duplicate-content-document-action.test.ts`, `link-author-action.test.ts`, `publish-new-person.test.ts`, `load-author-prompt.test.ts`, `load-person-link.test.ts`, `author-link-dialog.test.tsx`, `new-content-action.test.tsx`, `content-list-view.people.test.tsx`.
- Stories: `post-article.stories.tsx`.

## Related

- #2682 — verify the tenant-scoped path purge against a real running site.
- #3600 — coverage for link targets reached through a post's author.
