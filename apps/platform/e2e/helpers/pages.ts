import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

import {
  expectDraftSaved,
  fieldByLabel,
  headingBlockField,
  openPages,
  tEditor,
  tList,
} from './content-editor';
import { chooseContentLanguage } from './content-language';
import { removeDocumentForGood } from './content-trash';

const tLandingFields = makeEnTranslator('contentModel.page_landing.fields');

export type TQaPage = {
  title: string;
  address: string;
  heading: string;
};

export const landingTitleField = (page: Page) =>
  fieldByLabel(page, tLandingFields('title.label'));

export const landingHeadingField = (page: Page) =>
  headingBlockField(page, tLandingFields('headingBlock.label'));

export const createLandingPage = async (
  page: Page,
  { title, address, heading }: TQaPage,
) => {
  await openPages(page);
  await page
    .getByRole('button', { name: tEditor('sections.pages.newAction') })
    .click();
  await page
    .getByRole('menuitem', { name: tList('kinds.page_landing'), exact: true })
    .click();
  await landingTitleField(page).fill(title);
  await fieldByLabel(page, tLandingFields('slug.label')).fill(address);
  await landingHeadingField(page).fill(heading);
  await expectDraftSaved(page);
};

const openPagesIn = (language: TLocaleIsoCode) => async (page: Page) => {
  await openPages(page);
  await chooseContentLanguage(page, language);
};

export const removePageForGood = (
  page: Page,
  title: string,
  language: TLocaleIsoCode,
) => removeDocumentForGood(page, openPagesIn(language), title);
