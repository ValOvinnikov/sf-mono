import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { sectionPanel } from './module-sections';
import { startsWith } from './text-match';

const tPicker = makeEnTranslator('modulePicker');
const tViewTabs = makeEnTranslator('viewTabs');
const tSections = makeEnTranslator('moduleSectionsField');

const pickerDialog = (page: Page) =>
  page.getByRole('dialog', { name: tPicker('title') });

const openPicker = async (page: Page) => {
  await page
    .getByRole('button', { name: tSections('add'), exact: true })
    .click();
  return pickerDialog(page);
};

const addPicked = async (picker: Locator, name: string) => {
  await picker
    .getByRole('button', { name: tPicker('add', { name }), exact: true })
    .click();
  await expect(picker).toBeHidden();
};

export const addNewSection = async (
  page: Page,
  kindName: string,
  title: string,
) => {
  const picker = await openPicker(page);
  await picker.getByRole('radio', { name: kindName, exact: true }).click();
  await addPicked(picker, kindName);
  return sectionPanel(page, title);
};

export const addLibrarySection = async (page: Page, title: string) => {
  const picker = await openPicker(page);
  await picker
    .getByRole('tab', { name: startsWith(tViewTabs('libraryTab')) })
    .click();
  await picker.getByLabel(tPicker('searchLabel')).fill(title);
  await picker.getByRole('radio', { name: startsWith(title) }).click();
  await addPicked(picker, title);
  return sectionPanel(page, title);
};
