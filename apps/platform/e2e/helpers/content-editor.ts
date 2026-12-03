import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { expect, type Page } from '@playwright/test';

import { fillMessage, messages } from './messages';
import { openSidebarPage } from './test';

const {
  contentEditor: CONTENT_EDITOR,
  contentList: CONTENT_LIST,
  contentTrash: CONTENT_TRASH,
} = messages;
const {
  trash: EDITOR_TRASH,
  publish: PUBLISH,
  sections: SECTIONS,
} = CONTENT_EDITOR;
const TOPIC_FIELDS = messages.contentModel.blog_topic.fields;
const DRAFT_SAVED = fillMessage(CONTENT_EDITOR.saveStatus.SAVED, {
  time: '',
}).trim();

export type TQaTopic = {
  title: string;
  description: string;
};

const startsWith = (text: string) => new RegExp(`^${text}`);

export const topicTitleField = (page: Page) =>
  page.getByRole('textbox', { name: startsWith(TOPIC_FIELDS.title.label) });

export const topicDescriptionField = (page: Page) =>
  page.getByRole('textbox', {
    name: startsWith(TOPIC_FIELDS.description.label),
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
  await openSidebarPage(page, messages.navSections.contentMore);
  await page
    .getByRole('main')
    .getByRole('link', { name: startsWith(sectionName) })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: sectionName }),
  ).toBeVisible();
};

export const openTopics = (page: Page) =>
  openMoreSection(page, SECTIONS.topics.name);

export const createTopic = async (
  page: Page,
  { title, description }: TQaTopic,
) => {
  await page.getByRole('button', { name: SECTIONS.topics.newAction }).click();
  await topicTitleField(page).fill(title);
  await topicDescriptionField(page).fill(description);
  await expect(page.getByTestId(CONTENT_SAVE_STATUS_TEST_ID)).toHaveText(
    startsWith(DRAFT_SAVED),
  );
};

export const publishDocument = async (page: Page) => {
  await page
    .getByRole('button', { name: PUBLISH.publishAction, exact: true })
    .click();
  await expectToast(page, PUBLISH.publishedToast);
};

const moveToTrashFromMenu = async (
  page: Page,
  menuLabel: string,
  title: string,
) => {
  await page.getByRole('button', { name: menuLabel, exact: true }).click();
  await page
    .getByRole('menuitem', { name: EDITOR_TRASH.deleteButton, exact: true })
    .click();
  await confirmDialog(
    page,
    fillMessage(CONTENT_TRASH.deleteTitle, { title }),
    EDITOR_TRASH.deleteButton,
  );
  await expectToast(page, EDITOR_TRASH.moved);
};

export const moveRowToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(
    page,
    fillMessage(CONTENT_LIST.rowActionsLabel, { title }),
    title,
  );

export const moveOpenDocumentToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(page, CONTENT_TRASH.moreActions, title);
