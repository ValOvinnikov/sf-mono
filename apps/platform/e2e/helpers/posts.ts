import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';

import { expectDraftSaved, fieldByLabel, tEditor } from './content-editor';
import { openSidebarPage } from './test';
import { startsWith } from './text-match';

const tPostFields = makeEnTranslator('contentModel.page_post.fields');
const tPostEditor = makeEnTranslator('postEditor');
const tForm = makeEnTranslator('contentDocumentForm');
const POSTS_LABEL = makeEnTranslator('navSections')('contentSections.posts');
const SCHEDULED_TOAST_PREFIX = tEditor('publish.scheduledToast', { date: '' })
  .replace(/\.$/, '')
  .trimEnd();
// After 23:59 on the next calendar day, the date stays ahead in any time zone the site may use.
const LATE_TIME = '23:59';

export const SCHEDULED_STATUS = tEditor('status.SCHEDULED');

export type TQaPost = {
  title: string;
  introduction: string;
  body: string;
};

export const buildQaPost = (): TQaPost => {
  const runId = Date.now();
  return {
    title: `QA post ${runId}`,
    introduction: `QA introduction ${runId}`,
    body: `QA body ${runId}`,
  };
};

export const openPosts = async (page: Page) => {
  await openSidebarPage(page, POSTS_LABEL);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: tEditor('sections.posts.name'),
    }),
  ).toBeVisible();
};

const chooseFirstCandidate = async (page: Page, label: string) => {
  await page.getByRole('combobox', { name: startsWith(label) }).click();
  await page.getByRole('listbox').getByRole('option').first().click();
};

const keepFromSubscribers = async (page: Page) => {
  const sendSwitch = page.getByRole('switch', {
    name: tPostFields('sendToSubscribers.label'),
    exact: true,
  });
  await expect(sendSwitch).toBeVisible();
  if (await sendSwitch.isEnabled()) {
    await sendSwitch.setChecked(false);
  }
};

export const createPost = async (
  page: Page,
  { title, introduction, body }: TQaPost,
) => {
  await page
    .getByRole('button', { name: tEditor('sections.posts.newAction') })
    .click();
  await fieldByLabel(page, tPostEditor('titleLabel')).fill(title);
  await fieldByLabel(page, tPostEditor('introduction')).fill(introduction);
  await fieldByLabel(page, tPostFields('content.label')).click();
  await page.keyboard.type(body);
  await chooseFirstCandidate(page, tPostFields('author.label'));
  await chooseFirstCandidate(page, tPostFields('topic.label'));
  await keepFromSubscribers(page);
  await expectDraftSaved(page);
};

const toDateInputValue = (date: Date) => date.toISOString().slice(0, 10);

export const datePublishTomorrow = async (page: Page) => {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  await page
    .getByLabel(tForm('dateLabel'), { exact: true })
    .fill(toDateInputValue(tomorrow));
  await page.getByLabel(tForm('timeLabel'), { exact: true }).fill(LATE_TIME);
  await expectDraftSaved(page);
};

export const scheduleDocument = async (page: Page) => {
  await page
    .getByRole('button', {
      name: tEditor('publish.scheduleAction'),
      exact: true,
    })
    .click();
  await expect(
    page.getByText(startsWith(SCHEDULED_TOAST_PREFIX)),
  ).toBeVisible();
};
