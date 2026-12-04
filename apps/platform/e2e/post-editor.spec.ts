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
  createPost,
  datePublishTomorrow,
  openPosts,
  SCHEDULED_STATUS,
  scheduleDocument,
} from './helpers/posts';
import { expectSiteToShow } from './helpers/public-site';
import { qaPostgresOwner, qaSiteUrl } from './helpers/qa-env';
import { test } from './helpers/test';

const blogIndexUrl = (domain: string) =>
  new URL(routes.blogIndex(), qaSiteUrl(domain)).href;

const postOnIndex = (site: Page, title: string) =>
  site.getByRole('main').getByText(title, { exact: true });

test('an owner writes and publishes a post that reaches the blog index', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const post = buildQaPost();
  const { title } = post;
  const owner = qaPostgresOwner();
  await openOwnerDashboard(owner);

  try {
    await openPosts(page);
    await createPost(page, post);
    await publishDocument(page);
    await openPosts(page);
    await expect(contentRow(page, title)).toContainText(PUBLISHED_STATUS);

    await expectSiteToShow(context, blogIndexUrl(owner.domain), (site) =>
      expect(postOnIndex(site, title).first()).toBeVisible(),
    );
  } finally {
    await removeDocumentForGood(page, openPosts, title);
  }
});

test('an owner schedules a post a day ahead and it stays off the blog index', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const post = buildQaPost();
  const { title } = post;
  const owner = qaPostgresOwner();
  await openOwnerDashboard(owner);

  try {
    await openPosts(page);
    await createPost(page, post);
    await datePublishTomorrow(page);
    await scheduleDocument(page);
    await openPosts(page);
    await expect(contentRow(page, title)).toContainText(SCHEDULED_STATUS);

    const site = await context.newPage();
    await site.goto(blogIndexUrl(owner.domain));
    await expect(site.getByRole('main')).toBeVisible();
    await expect(postOnIndex(site, title)).toHaveCount(0);
  } finally {
    await removeDocumentForGood(page, openPosts, title);
  }
});
