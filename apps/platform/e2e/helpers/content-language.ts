import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

import { startsWith } from './text-match';

const tLanguage = makeEnTranslator('contentLanguage');
const tLanguageName = makeEnTranslator('languageNames');

const switcherLabel = (language: TLocaleIsoCode) =>
  tLanguage('switcherLabel', { language: tLanguageName(language) });

export const chooseContentLanguage = async (
  page: Page,
  language: TLocaleIsoCode,
) => {
  await page
    .getByRole('button', {
      name: startsWith(tLanguage('switcherLabel', { language: '' })),
    })
    .click();
  await page
    .getByRole('menuitemradio', { name: tLanguageName(language), exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: switcherLabel(language), exact: true }),
  ).toBeVisible();
};

export const createTranslation = async (
  page: Page,
  language: TLocaleIsoCode,
) => {
  const name = tLanguageName(language);
  await expect(
    page.getByText(tLanguage('missingTitle', { language: name }), {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole('button', {
      name: tLanguage('createVersion', { language: name }),
      exact: true,
    })
    .click();
};
