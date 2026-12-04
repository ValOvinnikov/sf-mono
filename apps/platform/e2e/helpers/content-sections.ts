import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import { expectDraftSaved, openMoreSection } from './content-editor';
import { startsWith } from './text-match';

const tEditor = makeEnTranslator('contentEditor');
const tPersonFields = makeEnTranslator('contentModel.person.fields');
const tFaqFields = makeEnTranslator('contentModel.block_faq.fields');

export type TQaFaqEntry = {
  title: string;
  question: string;
};

export const PERSON_BIO_LABEL = tPersonFields('bio.label');
export const FAQ_ANSWER_LABEL = tFaqFields('answer.label');

export const openPeople = (page: Page) =>
  openMoreSection(page, tEditor('sections.people.name'));

export const openReusableBlocks = (page: Page) =>
  openMoreSection(page, tEditor('sections.reusable-blocks.name'));

export const openLinks = (page: Page) =>
  openMoreSection(page, tEditor('sections.links.name'));

const fillField = (page: Page, label: string, value: string) =>
  page.getByRole('textbox', { name: startsWith(label) }).fill(value);

export const createPerson = async (page: Page, name: string) => {
  await page
    .getByRole('button', { name: tEditor('sections.people.newAction') })
    .click();
  await fillField(page, tPersonFields('name.label'), name);
  await expectDraftSaved(page);
};

export const createFaqEntry = async (
  page: Page,
  { title, question }: TQaFaqEntry,
) => {
  await page
    .getByRole('button', {
      name: tEditor('sections.reusable-blocks.newAction'),
    })
    .click();
  await page
    .getByRole('menuitem', {
      name: makeEnTranslator('contentList')('kinds.block_faq'),
    })
    .click();
  await fillField(page, tFaqFields('title.label'), title);
  await fillField(page, tFaqFields('question.label'), question);
  await expectDraftSaved(page);
};
