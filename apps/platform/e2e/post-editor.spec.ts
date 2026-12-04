import { expect, type Page } from '@playwright/test';
import { routes } from '@shinefold/config/routes';

import {
  contentRow,
  publishDocument,
  PUBLISHED_STATUS,
} from './helpers/content-editor';
import { removeDocumentForGood } from './helpers/content-trash';
import {
  buildQaPost,
  type TQaPost,
  createPost,
  datePublishTomorrow,
  openPosts,
  SCHEDULED_STATUS,
  scheduleDocument,
} from './helpers/posts';
import { expectSiteToShow } from './helpers/public-site';
import { qaPostgresOwner, qaSiteUrl, type TQaOwner } from './helpers/qa-env';
import { test } from './helpers/test';

const blogIndexUrl = (domain: string) =>
  new URL(routes.blogIndex(), qaSiteUrl(domain)).href;

const postOnIndex = (site: Page, title: string) =>
  site.getByRole('main').getByText(title, { exact: true });

type TPostEditorFixtures = {
  page: Page;
  openOwnerDashboard: (owner: TQaOwner) => Promise<void>;
};

const withNewPost = async (
  { page, openOwnerDashboard }: TPostEditorFixtures,
  steps: (post: TQaPost, owner: TQaOwner) => Promise<void>,
) => {
  test.slow();
  const post = buildQaPost();
  const owner = qaPostgresOwner();
  await openOwnerDashboard(owner);

  try {
    await openPosts(page);
    await createPost(page, post);
    await steps(post, owner);
  } finally {
    await removeDocumentForGood(page, openPosts, post.title);
  }
};

test('an owner writes and publishes a post that reaches the blog index', ({
  page,
  context,
  openOwnerDashboard,
}) =>
  withNewPost({ page, openOwnerDashboard }, async ({ title }, { domain }) => {
    await publishDocument(page);
    await openPosts(page);
    await expect(contentRow(page, title)).toContainText(PUBLISHED_STATUS);

    await expectSiteToShow(context, blogIndexUrl(domain), (site) =>
      expect(postOnIndex(site, title).first()).toBeVisible(),
    );
  }));

test('an owner schedules a post a day ahead and it stays off the blog index', ({
  page,
  context,
  openOwnerDashboard,
}) =>
  withNewPost({ page, openOwnerDashboard }, async ({ title }, { domain }) => {
    await datePublishTomorrow(page);
    await scheduleDocument(page);
    await openPosts(page);
    await expect(contentRow(page, title)).toContainText(SCHEDULED_STATUS);

    const site = await context.newPage();
    await site.goto(blogIndexUrl(domain));
    await expect(site.getByRole('main')).toBeVisible();
    await expect(postOnIndex(site, title)).toHaveCount(0);
  }));
