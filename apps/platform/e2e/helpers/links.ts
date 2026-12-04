import { makeEnTranslator } from '@platform/testing/en-translator';
import type { Page } from '@playwright/test';
import { LINK_TYPE } from '@shinefold/config/constants';

import {
  expectDraftSaved,
  fieldByLabel,
  openMoreSection,
  publishDocument,
  tEditor,
} from './content-editor';

const tLinkFields = makeEnTranslator('contentModel.link.fields');

export type TQaLink = {
  title: string;
  label: string;
  url: string;
};

export const openLinks = (page: Page) =>
  openMoreSection(page, tEditor('sections.links.name'));

export const publishWebAddressLink = async (
  page: Page,
  { title, label, url }: TQaLink,
) => {
  await openLinks(page);
  await page
    .getByRole('button', { name: tEditor('sections.links.newAction') })
    .click();
  await fieldByLabel(page, tLinkFields('title.label')).fill(title);
  await fieldByLabel(page, tLinkFields('label.label')).fill(label);
  await page
    .getByRole('radio', {
      name: tLinkFields(`linkType.options.${LINK_TYPE.EXTERNAL}`),
      exact: true,
    })
    .check();
  await fieldByLabel(page, tLinkFields('url.label')).fill(url);
  await expectDraftSaved(page);
  await publishDocument(page);
};
