import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import { expectDraftSaved, openMoreSection } from './content-editor';
import { startsWith } from './text-match';

const tEditor = makeEnTranslator('contentEditor');
const tPersonFields = makeEnTranslator('contentModel.person.fields');

export const PERSON_IMAGE_LABEL = tPersonFields('image.label');

export const openPeople = (page: Page) =>
  openMoreSection(page, tEditor('sections.people.name'));

const fillField = (page: Page, label: string, value: string) =>
  page.getByRole('textbox', { name: startsWith(label) }).fill(value);

export const createPerson = async (page: Page, name: string) => {
  await page
    .getByRole('button', { name: tEditor('sections.people.newAction') })
    .click();
  await fillField(page, tPersonFields('name.label'), name);
  await expectDraftSaved(page);
};
