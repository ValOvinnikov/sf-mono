import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import {
  confirmDialog,
  expectToast,
  moveRowToTrash,
  openMoreSection,
  rowActionsButton,
} from './content-editor';

const tTrash = makeEnTranslator('contentTrash');

export const openTrash = (page: Page) =>
  openMoreSection(
    page,
    makeEnTranslator('contentEditor')('sections.trash.name'),
  );

export const restoreButton = (page: Page, title: string) =>
  page.getByRole('button', {
    name: tTrash('restoreItem', { title }),
  });

const deleteForeverButton = (page: Page, title: string) =>
  page.getByRole('button', {
    name: tTrash('deleteForeverItem', { title }),
  });

export const restoreFromTrash = async (page: Page, title: string) => {
  await restoreButton(page, title).click();
  await expectToast(page, tTrash('restoredToast'));
};

export const deleteForever = async (page: Page, title: string) => {
  await deleteForeverButton(page, title).click();
  await confirmDialog(
    page,
    tTrash('deleteForeverTitle', { title }),
    tTrash('deleteForever'),
  );
  await expectToast(page, tTrash('deletedForeverToast'));
};

export const deleteForeverIfTrashed = async (page: Page, title: string) => {
  await openTrash(page);
  if (await deleteForeverButton(page, title).count()) {
    await deleteForever(page, title);
  }
};

export const removeDocumentForGood = async (
  page: Page,
  openList: (page: Page) => Promise<void>,
  title: string,
) => {
  await openList(page);
  if (await rowActionsButton(page, title).count()) {
    await moveRowToTrash(page, title);
  }
  await deleteForeverIfTrashed(page, title);
};
