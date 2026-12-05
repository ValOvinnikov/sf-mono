import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import {
  expectDraftSaved,
  fieldByLabel,
  publishDocument,
  tEditor,
} from './content-editor';
import { chooseCandidate } from './reference-candidate';
import { openSidebarPage } from './test';

const tNavigation = makeEnTranslator('navigationEditor');
const tLinkFields = makeEnTranslator('contentModel.link.fields');
const tListField = makeEnTranslator('sortableListField');
const tOwnerOnly = makeEnTranslator('contentEditor.ownerOnly');
const NAVIGATION_LABEL = makeEnTranslator('navSections')(
  'contentSections.navigation',
);

export const MENU_OWNER_ONLY_NOTICE = tOwnerOnly('notice', {
  section: tOwnerOnly('sections.NAVIGATION'),
});

export type TQaMenuLink = {
  title: string;
  label: string;
};

export const openNavigation = async (page: Page) => {
  await openSidebarPage(page, NAVIGATION_LABEL);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: tEditor('sections.navigation.name'),
    }),
  ).toBeVisible();
};

export const addMenuItemButton = (page: Page) =>
  page.getByRole('button', { name: tNavigation('addMenuItem'), exact: true });

const menuList = (page: Page): Locator =>
  page.getByRole('list', { name: tNavigation('menu'), exact: true });

export const addMenuItemToPage = async (
  page: Page,
  { title, label }: TQaMenuLink,
  pageTitle: string,
) => {
  await openNavigation(page);
  await addMenuItemButton(page).click();
  const item = menuList(page).getByRole('listitem').last();
  await fieldByLabel(item, tLinkFields('title.label')).fill(title);
  await fieldByLabel(item, tLinkFields('label.label')).fill(label);
  await chooseCandidate(
    page,
    tLinkFields('internalReference.label'),
    pageTitle,
    item,
  );
  await expectDraftSaved(page);
  await publishDocument(page);
};

export const removeMenuItem = async (page: Page, label: string) => {
  await openNavigation(page);
  const editButton = page.getByRole('button', {
    name: tListField('editItem', { title: label }),
    exact: true,
  });
  if (!(await editButton.count())) return;
  await editButton.click();
  await menuList(page)
    .getByRole('listitem')
    .filter({ hasText: label })
    .getByRole('button', { name: tListField('remove'), exact: true })
    .click();
  await expect(editButton).toHaveCount(0);
  await expectDraftSaved(page);
  await publishDocument(page);
};
