import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

import { expectToast, openModules, publishButton } from './content-editor';
import { chooseContentLanguage } from './content-language';

const tPublish = makeEnTranslator('contentEditor.publish');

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
  await publishButton(page).click();
  const publishEverywhere = page
    .getByRole('alertdialog')
    .getByRole('button', { name: tPublish('publishEverywhere'), exact: true });
  const publishedToast = page.getByText(tPublish('publishedToast'), {
    exact: true,
  });
  await expect(publishEverywhere.or(publishedToast)).toBeVisible();
  if (await publishEverywhere.isVisible()) {
    await publishEverywhere.click();
  }
  await expectToast(page, tPublish('publishedToast'));
};
