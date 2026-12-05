import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import {
  expectToast,
  fieldByLabel,
  headingBlockField,
  openPages,
  tEditor,
} from './content-editor';
import { startsWith } from './text-match';

const tPicker = makeEnTranslator('modulePicker');
const tPreview = makeEnTranslator('contentPreview');
const tList = makeEnTranslator('sortableListField');
const tCta = makeEnTranslator('contentModel.module_cta');
const tReference = makeEnTranslator('contentDocumentForm.reference');
const tButton = makeEnTranslator('contentModel.ctaButton');

export const CTA_NAME = tCta('title');
const BUTTON_NAME = tButton('title');
const PREVIEW_REFRESH_TIMEOUT_MS = 30_000;

export const ctaTitleFor = (pageTitle: string) =>
  tPicker('moduleTitle', { type: CTA_NAME, page: pageTitle });

export const sectionPanel = (page: Page, title: string) =>
  page.getByRole('group', { name: title, exact: true });

export const ctaHeadingField = (section: Page | Locator) =>
  headingBlockField(section, tCta('fields.headingBlock.label'));

export const ctaTextField = (section: Locator) =>
  fieldByLabel(section, tCta('fields.content.label'));

export const addCtaButton = async (section: Locator, linkTitle: string) => {
  await section
    .getByRole('button', {
      name: tList('add', { item: BUTTON_NAME }),
      exact: true,
    })
    .click();
  await section
    .getByPlaceholder(
      tReference('choose', { type: tButton('fields.link.label') }),
    )
    .fill(linkTitle);
  await section
    .page()
    .getByRole('option', { name: startsWith(linkTitle) })
    .click();
};

export const removeCtaButton = async (section: Locator) => {
  await section
    .getByRole('button', {
      name: tList('editItem', { title: BUTTON_NAME }),
      exact: true,
    })
    .click();
  await section
    .getByRole('button', { name: tList('remove'), exact: true })
    .click();
};

export const expectPreviewToShow = async (
  page: Page,
  pageTitle: string,
  text: string,
) => {
  await expect(
    page
      .getByTitle(tPreview('frameTitle', { title: pageTitle }), {
        exact: true,
      })
      .contentFrame()
      .getByText(text, { exact: true }),
  ).toBeVisible({ timeout: PREVIEW_REFRESH_TIMEOUT_MS });
};

export const publishCopyForThisPage = async (
  page: Page,
  otherPages: number,
) => {
  await page
    .getByRole('button', {
      name: tEditor('publish.publishAction'),
      exact: true,
    })
    .click();
  await page
    .getByRole('alertdialog', {
      name: tEditor('publish.sharedTitle', { count: otherPages }),
    })
    .getByRole('button', {
      name: tEditor('publish.copyForThisPage'),
      exact: true,
    })
    .click();
  await expectToast(page, tEditor('publish.copiedToast'));
};

export const openPageEditor = async (page: Page, title: string) => {
  await openPages(page);
  const pageLink = page
    .getByRole('main')
    .getByRole('link', { name: title, exact: true });
  if (!(await pageLink.count())) return false;
  await pageLink.click();
  return true;
};

export const openSection = (page: Page, title: string) =>
  page
    .getByRole('button', {
      name: tList('editItem', { title }),
      exact: true,
    })
    .click();
