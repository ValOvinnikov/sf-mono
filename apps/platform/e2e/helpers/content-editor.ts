import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { openSidebarPage } from './test';
import { startsWith } from './text-match';

export const tEditor = makeEnTranslator('contentEditor');
const tList = makeEnTranslator('contentList');
const tTrash = makeEnTranslator('contentTrash');
const tTopicFields = makeEnTranslator('contentModel.blog_topic.fields');
const tHomeFields = makeEnTranslator('contentModel.page_home.fields');
const tHeadingBlockFields = makeEnTranslator(
  'contentModel.pageHeadingBlock.fields',
);
const tPageTree = makeEnTranslator('pageTree');
const SHOW_PAGE_DETAILS_LABEL = makeEnTranslator('contentDocumentForm')(
  'showSection',
  { title: makeEnTranslator('pageEditor')('details') },
);
const PAGES_LABEL = makeEnTranslator('navSections')('contentSections.pages');
export const DELETE_LABEL = tEditor('trash.deleteButton');
const DRAFT_SAVED = tEditor('saveStatus.SAVED', { time: '' }).trim();

export type TQaTopic = {
  title: string;
  description: string;
};

export const topicTitleField = (page: Page) =>
  page.getByRole('textbox', { name: startsWith(tTopicFields('title.label')) });

export const topicDescriptionField = (page: Page) =>
  page.getByRole('textbox', {
    name: startsWith(tTopicFields('description.label')),
  });

export const fieldByLabel = (scope: Page | Locator, label: string) =>
  scope.getByRole('textbox', { name: startsWith(label) });

export const homeHeadingField = (page: Page) =>
  page
    .getByRole('region', {
      name: tHomeFields('headingBlock.label'),
      exact: true,
    })
    .first()
    .getByRole('textbox', {
      name: startsWith(tHeadingBlockFields('heading.label')),
    });

export const contentRow = (page: Page, title: string) =>
  page.getByRole('row').filter({ hasText: title });

export const expectToast = async (page: Page, message: string) => {
  await expect(page.getByText(message, { exact: true })).toBeVisible();
};

export const confirmDialog = async (
  page: Page,
  dialogTitle: string,
  confirmLabel: string,
) => {
  await page
    .getByRole('alertdialog', { name: dialogTitle })
    .getByRole('button', { name: confirmLabel, exact: true })
    .click();
};

export const openMoreSection = async (page: Page, sectionName: string) => {
  await openSidebarPage(page, makeEnTranslator('navSections')('contentMore'));
  await page
    .getByRole('main')
    .getByRole('link', { name: startsWith(sectionName) })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: sectionName }),
  ).toBeVisible();
};

export const openTopics = (page: Page) =>
  openMoreSection(page, tEditor('sections.topics.name'));

export const expectSaveStatus = async (page: Page, prefix: string) => {
  await expect(page.getByTestId(CONTENT_SAVE_STATUS_TEST_ID)).toHaveText(
    startsWith(prefix),
  );
};

export const expectDraftSaved = (page: Page) =>
  expectSaveStatus(page, DRAFT_SAVED);

export const createTopic = async (
  page: Page,
  { title, description }: TQaTopic,
) => {
  await page
    .getByRole('button', { name: tEditor('sections.topics.newAction') })
    .click();
  await topicTitleField(page).fill(title);
  await topicDescriptionField(page).fill(description);
  await expectDraftSaved(page);
};

export const openHomePage = async (page: Page) => {
  await openSidebarPage(page, PAGES_LABEL);
  await page
    .getByRole('main')
    .getByRole('link', {
      name: tPageTree('fixedTitles.page_home'),
      exact: true,
    })
    .click();
  await page
    .getByRole('button', { name: SHOW_PAGE_DETAILS_LABEL, exact: true })
    .click();
};

export const publishDocument = async (page: Page) => {
  await page
    .getByRole('button', {
      name: tEditor('publish.publishAction'),
      exact: true,
    })
    .click();
  await expectToast(page, tEditor('publish.publishedToast'));
};

const moveToTrashFromMenu = async (
  page: Page,
  menuLabel: string,
  title: string,
) => {
  await page.getByRole('button', { name: menuLabel, exact: true }).click();
  await page.getByRole('menuitem', { name: DELETE_LABEL, exact: true }).click();
  await confirmDialog(page, tTrash('deleteTitle', { title }), DELETE_LABEL);
  await expectToast(page, tEditor('trash.moved'));
};

export const moveRowToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(page, tList('rowActionsLabel', { title }), title);

export const moveOpenDocumentToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(page, tTrash('moreActions'), title);
