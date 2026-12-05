import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

import { expectToast, openModules, tEditor } from './content-editor';
import { chooseContentLanguage } from './content-language';
import { startsWith } from './text-match';

const tPublish = makeEnTranslator('contentEditor.publish');
const SHARED_EVERYWHERE_PREFIX = tPublish('sharedEverywhereTitle', {
  count: 0,
}).replace(/\d.*$/, '');

export const openModule = async (
  page: Page,
  title: string,
  language: TLocaleIsoCode,
) => {
  await openModules(page);
  await chooseContentLanguage(page, language);
  await page
    .getByRole('main')
    .getByRole('link', { name: title, exact: true })
    .click();
};

export const publishModuleEverywhere = async (page: Page) => {
  await page
    .getByRole('button', {
      name: tEditor('publish.publishAction'),
      exact: true,
    })
    .click();
  const sharedDialog = page.getByRole('alertdialog', {
    name: startsWith(SHARED_EVERYWHERE_PREFIX),
  });
  const publishedToast = page.getByText(tPublish('publishedToast'), {
    exact: true,
  });
  await expect(sharedDialog.or(publishedToast)).toBeVisible();
  if (await sharedDialog.isVisible()) {
    await sharedDialog
      .getByRole('button', { name: tPublish('publishEverywhere'), exact: true })
      .click();
  }
  await expectToast(page, tPublish('publishedToast'));
};
