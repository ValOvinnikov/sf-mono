import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import {
  expectDraftSaved,
  fieldByLabel,
  openMoreSection,
  tEditor,
} from './content-editor';

const tPersonFields = makeEnTranslator('contentModel.person.fields');

export const PERSON_BIO_LABEL = tPersonFields('bio.label');
export const PERSON_IMAGE_LABEL = tPersonFields('image.label');

export const openPeople = (page: Page) =>
  openMoreSection(page, tEditor('sections.people.name'));

export const createPerson = async (page: Page, name: string) => {
  await page
    .getByRole('button', { name: tEditor('sections.people.newAction') })
    .click();
  await fieldByLabel(page, tPersonFields('name.label')).fill(name);
  await expectDraftSaved(page);
};
