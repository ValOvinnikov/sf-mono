import { KEY } from '@platform/constants/keyboard';
import {
  RICH_TEXT_LINK_TARGET,
  RICH_TEXT_LINK_TEST_ID,
  type TRichTextLinkTarget,
} from '@platform/constants/rich-text-link';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { startsWith } from './text-match';

const tToolbar = makeEnTranslator('portableTextEditorToolbar');
const tLink = makeEnTranslator('contentEditor.richText.link');

export type TChosenPageLink = {
  pageTitle: string;
  isReused: boolean;
};

export const richTextField = (page: Page, label: string) =>
  page.getByRole('textbox', { name: startsWith(label) });

const toolbarButton = (page: Page, label: string) =>
  page
    .getByRole('toolbar', { name: tToolbar('formatting') })
    .getByRole('button', { name: label, exact: true });

export const linkedText = (field: Locator) =>
  field.getByTestId(RICH_TEXT_LINK_TEST_ID);

export const selectPhraseOnCaretLine = async (
  page: Page,
  line: string,
  phrase: string,
) => {
  const { keyboard } = page;
  await keyboard.press(KEY.HOME);
  for (let step = 0; step < line.indexOf(phrase); step += 1) {
    await keyboard.press(KEY.ARROW_RIGHT);
  }
  for (let step = 0; step < phrase.length; step += 1) {
    await keyboard.press(`Shift+${KEY.ARROW_RIGHT}`);
  }
};

export const pressToolbarToggle = (page: Page, key: 'bold' | 'bulletList') =>
  toolbarButton(page, tToolbar(key)).click();

const addLinkDialog = (page: Page) =>
  page.getByRole('dialog', { name: tLink('addTitle') });

const editLinkDialog = (page: Page) =>
  page.getByRole('dialog', { name: tLink('editTitle') });

const chooseTarget = (dialog: Locator, target: TRichTextLinkTarget) =>
  dialog
    .getByRole('button', { name: tLink(`targets.${target}`), exact: true })
    .click();

const saveLink = async (dialog: Locator) => {
  await dialog
    .getByRole('button', { name: tLink('save'), exact: true })
    .click();
  await expect(dialog).toBeHidden();
};

const hasSavedLinkTitled = async (dialog: Locator, title: string) => {
  await chooseTarget(dialog, RICH_TEXT_LINK_TARGET.SAVED);
  await dialog
    .getByRole('combobox', { name: tLink('findSavedLink') })
    .fill(title);
  const matches = dialog.getByRole('option');
  await expect(
    matches.or(dialog.getByText(tLink('noSavedLinkMatch', { search: title }))),
  ).not.toHaveCount(0);
  const count = await matches
    .filter({ has: dialog.getByText(title, { exact: true }) })
    .count();
  await chooseTarget(dialog, RICH_TEXT_LINK_TARGET.PAGE);
  return count > 0;
};

export const linkToFirstPage = async (page: Page): Promise<TChosenPageLink> => {
  await toolbarButton(page, tLink('link')).click();
  const dialog = addLinkDialog(page);
  const search = dialog.getByRole('combobox', { name: tLink('findPage') });
  await dialog.getByRole('option').first().click();
  await expect(search).not.toHaveValue('');
  const pageTitle = await search.inputValue();
  const isReused = await hasSavedLinkTitled(dialog, pageTitle);
  await saveLink(dialog);
  return { pageTitle, isReused };
};

const addressField = (dialog: Locator) =>
  dialog.getByRole('textbox', {
    name: startsWith(tLink(`targets.${RICH_TEXT_LINK_TARGET.ADDRESS}`)),
  });

const newTabCheckbox = (dialog: Locator) =>
  dialog.getByRole('checkbox', { name: tLink('openInNewTab') });

export const linkToWebAddressInNewTab = async (page: Page, url: string) => {
  await toolbarButton(page, tLink('link')).click();
  const dialog = addLinkDialog(page);
  await chooseTarget(dialog, RICH_TEXT_LINK_TARGET.ADDRESS);
  await addressField(dialog).fill(url);
  await newTabCheckbox(dialog).check();
  await saveLink(dialog);
};

const cancelLink = async (dialog: Locator) => {
  await dialog
    .getByRole('button', { name: tLink('cancel'), exact: true })
    .click();
  await expect(dialog).toBeHidden();
};

// The dialog picks its tab as it opens, before the field may have resolved the link's document.
const reopenOnWebAddress = (page: Page, field: Locator) =>
  expect(async () => {
    await linkedText(field).click();
    const dialog = editLinkDialog(page);
    await expect(dialog).toBeVisible();
    const isOnWebAddress = await addressField(dialog).isVisible();
    if (!isOnWebAddress) await cancelLink(dialog);
    expect(isOnWebAddress).toBe(true);
  }).toPass();

export const expectWebAddressLinkKept = async (
  page: Page,
  field: Locator,
  url: string,
) => {
  await reopenOnWebAddress(page, field);
  const dialog = editLinkDialog(page);
  await expect(addressField(dialog)).toHaveValue(url);
  await expect(newTabCheckbox(dialog)).toBeChecked();
  await cancelLink(dialog);
};
