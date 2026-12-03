import type { Page } from '@playwright/test';

import {
  confirmDialog,
  contentRow,
  expectToast,
  moveRowToTrash,
  openMoreSection,
  openTopics,
} from './content-editor';
import { fillMessage, messages } from './messages';

const { contentTrash: CONTENT_TRASH } = messages;

export const openTrash = (page: Page) =>
  openMoreSection(page, messages.contentEditor.sections.trash.name);

export const restoreButton = (page: Page, title: string) =>
  page.getByRole('button', {
    name: fillMessage(CONTENT_TRASH.restoreItem, { title }),
  });

const deleteForeverButton = (page: Page, title: string) =>
  page.getByRole('button', {
    name: fillMessage(CONTENT_TRASH.deleteForeverItem, { title }),
  });

export const restoreFromTrash = async (page: Page, title: string) => {
  await restoreButton(page, title).click();
  await expectToast(page, CONTENT_TRASH.restoredToast);
};

export const deleteForever = async (page: Page, title: string) => {
  await deleteForeverButton(page, title).click();
  await confirmDialog(
    page,
    fillMessage(CONTENT_TRASH.deleteForeverTitle, { title }),
    CONTENT_TRASH.deleteForever,
  );
  await expectToast(page, CONTENT_TRASH.deletedForeverToast);
};

export const removeTopicForGood = async (page: Page, title: string) => {
  await openTopics(page);
  if (await contentRow(page, title).count()) {
    await moveRowToTrash(page, title);
  }
  await openTrash(page);
  if (await deleteForeverButton(page, title).count()) {
    await deleteForever(page, title);
  }
};
