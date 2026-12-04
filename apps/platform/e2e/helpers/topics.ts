import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';

import {
  expectDraftSaved,
  fieldByLabel,
  openMoreSection,
  tEditor,
} from './content-editor';

const tTopicFields = makeEnTranslator('contentModel.blog_topic.fields');

export type TQaTopic = {
  title: string;
  description: string;
};

export const topicTitleField = (page: Page) =>
  fieldByLabel(page, tTopicFields('title.label'));

export const topicDescriptionField = (page: Page) =>
  fieldByLabel(page, tTopicFields('description.label'));

export const openTopics = (page: Page) =>
  openMoreSection(page, tEditor('sections.topics.name'));

export const createTopic = async (
  page: Page,
  { title, description }: TQaTopic,
) => {
  await page
    .getByRole('button', { name: tEditor('sections.topics.newAction') })
    .click();
  await topicTitleField(page).fill(title);
  await topicDescriptionField(page).fill(description);
  await expectDraftSaved(page);
};
