import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import {
  expectDraftSaved,
  fieldByLabel,
  openMoreSection,
  tEditor,
  tList,
} from './content-editor';

const tFaqFields = makeEnTranslator('contentModel.block_faq.fields');

export type TQaFaqEntry = {
  title: string;
  question: string;
};

export const FAQ_ANSWER_LABEL = tFaqFields('answer.label');

export const openReusableBlocks = (page: Page) =>
  openMoreSection(page, tEditor('sections.reusable-blocks.name'));

export const createFaqEntry = async (
  page: Page,
  { title, question }: TQaFaqEntry,
) => {
  await page
    .getByRole('button', {
      name: tEditor('sections.reusable-blocks.newAction'),
    })
    .click();
  await page.getByRole('menuitem', { name: tList('kinds.block_faq') }).click();
  await fieldByLabel(page, tFaqFields('title.label')).fill(title);
  await fieldByLabel(page, tFaqFields('question.label')).fill(question);
  await expectDraftSaved(page);
};
