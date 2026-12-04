import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import { expectDraftSaved, openMoreSection } from './content-editor';
import { startsWith } from './text-match';

const tEditor = makeEnTranslator('contentEditor');
const tPersonFields = makeEnTranslator('contentModel.person.fields');

export const PERSON_IMAGE_LABEL = tPersonFields('image.label');

export const openPeople = (page: Page) =>
  openMoreSection(page, tEditor('sections.people.name'));

export const createPerson = async (page: Page, name: string) => {
  await page
    .getByRole('button', { name: tEditor('sections.people.newAction') })
    .click();
  await page
    .getByRole('textbox', { name: startsWith(tPersonFields('name.label')) })
    .fill(name);
  await expectDraftSaved(page);
};
