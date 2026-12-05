import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import {
  expectDraftSaved,
  fieldByLabel,
  openSidebarSection,
  publishDocument,
} from './content-editor';
import { chooseCandidate } from './reference-candidate';

const tNavigation = makeEnTranslator('navigationEditor');
const tLinkFields = makeEnTranslator('contentModel.link.fields');
const tListField = makeEnTranslator('sortableListField');
const tOwnerOnly = makeEnTranslator('contentEditor.ownerOnly');

export const MENU_OWNER_ONLY_NOTICE = tOwnerOnly('notice', {
  section: tOwnerOnly('sections.NAVIGATION'),
});

export const PAGE_OWNER_ONLY_NOTE = tOwnerOnly('pageNote');

export type TQaMenuLink = {
  title: string;
  label: string;
};

export const openNavigation = (page: Page) =>
  openSidebarSection(page, CONTENT_SECTION.NAVIGATION);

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

const menuItem = (page: Page, label: string) =>
  menuList(page)
    .getByRole('listitem')
    .filter({ has: page.getByText(label, { exact: true }) });

export const removeMenuItem = async (page: Page, label: string) => {
  await openNavigation(page);
  const item = menuItem(page, label);
  if (!(await item.count())) return;
  const removeButton = item.getByRole('button', {
    name: tListField('remove'),
    exact: true,
  });
  if (!(await removeButton.isVisible())) {
    await item
      .getByRole('button', {
        name: tListField('editItem', { title: label }),
        exact: true,
      })
      .or(
        item.getByRole('button', {
          name: tListField('fixItem', { title: label }),
          exact: true,
        }),
      )
      .click();
  }
  await removeButton.click();
  await expect(item).toHaveCount(0);
  await expectDraftSaved(page);
  await publishDocument(page);
};
