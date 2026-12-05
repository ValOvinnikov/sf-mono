import {
  CONTENT_SAVE_STATUS_TEST_ID,
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { openSidebarPage } from './test';
import { startsWith } from './text-match';

export const tEditor = makeEnTranslator('contentEditor');
export const tList = makeEnTranslator('contentList');
const tTrash = makeEnTranslator('contentTrash');
const tHomeFields = makeEnTranslator('contentModel.page_home.fields');
const tHeadingBlockFields = makeEnTranslator(
  'contentModel.pageHeadingBlock.fields',
);
const tPageTree = makeEnTranslator('pageTree');
const SHOW_PAGE_DETAILS_LABEL = makeEnTranslator('contentDocumentForm')(
  'showSection',
  { title: makeEnTranslator('pageEditor')('details') },
);
const tNavSections = makeEnTranslator('navSections');
export const DELETE_LABEL = tEditor('trash.deleteButton');
const DRAFT_SAVED = tEditor('saveStatus.SAVED', { time: '' }).trim();
export const PUBLISHED_STATUS = tEditor('status.PUBLISHED');

export const fieldByLabel = (scope: Page | Locator, label: string) =>
  scope.getByRole('textbox', { name: startsWith(label) });

export const headingBlockField = (scope: Page | Locator, blockLabel: string) =>
  scope
    .getByRole('region', { name: blockLabel, exact: true })
    .first()
    .getByRole('textbox', {
      name: startsWith(tHeadingBlockFields('heading.label')),
    });

export const homeHeadingField = (page: Page) =>
  headingBlockField(page, tHomeFields('headingBlock.label'));

export const contentRow = (page: Page, title: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('link', { name: title, exact: true }) });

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

export const expectSaveStatus = async (page: Page, prefix: string) => {
  await expect(page.getByTestId(CONTENT_SAVE_STATUS_TEST_ID)).toHaveText(
    startsWith(prefix),
  );
};

export const expectDraftSaved = (page: Page) =>
  expectSaveStatus(page, DRAFT_SAVED);

export const openSidebarSection = async (
  page: Page,
  section: TContentSection,
) => {
  await openSidebarPage(page, tNavSections(`contentSections.${section}`));
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: tEditor(`sections.${section}.name`),
    }),
  ).toBeVisible();
};

export const openPages = (page: Page) =>
  openSidebarSection(page, CONTENT_SECTION.PAGES);

export const openModules = (page: Page) =>
  openSidebarSection(page, CONTENT_SECTION.MODULES);

export const openHomePage = async (page: Page) => {
  await openPages(page);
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

export const publishButton = (page: Page) =>
  page.getByRole('button', {
    name: tEditor('publish.publishAction'),
    exact: true,
  });

export const moreActionsButton = (page: Page) =>
  page.getByRole('button', { name: tTrash('moreActions'), exact: true });

export const publishDocument = async (page: Page) => {
  await publishButton(page).click();
  await expectToast(page, tEditor('publish.publishedToast'));
};

export const rowActionsButton = (page: Page, title: string) =>
  page.getByRole('button', {
    name: tList('rowActionsLabel', { title }),
    exact: true,
  });

const moveToTrashFromMenu = async (
  page: Page,
  menuButton: Locator,
  title: string,
) => {
  await menuButton.click();
  await page.getByRole('menuitem', { name: DELETE_LABEL, exact: true }).click();
  await confirmDialog(page, tTrash('deleteTitle', { title }), DELETE_LABEL);
  await expectToast(page, tEditor('trash.moved'));
};

export const moveRowToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(page, rowActionsButton(page, title), title);

export const moveOpenDocumentToTrash = (page: Page, title: string) =>
  moveToTrashFromMenu(page, moreActionsButton(page), title);
