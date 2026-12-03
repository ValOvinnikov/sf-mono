import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';

import { startsWith } from './text-match';

const tOnboarding = makeEnTranslator('onboardingForm');
const CONTINUE_LABEL = tOnboarding('continue');
const ADDRESS_AVAILABLE = tOnboarding.markup('siteAddressAvailable', {
  address: '',
  detail: () => '',
  host: () => '',
});
const ACCEPT_TERMS = makeEnTranslator('termsAcceptance').markup('acceptTerms', {
  terms: (chunks) => chunks,
  privacy: (chunks) => chunks,
});
const ADDRESS_CHECK_TIMEOUT_MS = 15_000;

export type TQaSite = {
  name: string;
  slug: string;
};

const clickContinue = async (page: Page) => {
  await page.getByRole('button', { name: CONTINUE_LABEL, exact: true }).click();
};

export const createSiteThroughWizard = async (
  page: Page,
  { name, slug }: TQaSite,
) => {
  await page
    .getByRole('combobox', { name: tOnboarding('siteTypeLabel') })
    .click();
  await page
    .getByRole('option', { name: tOnboarding('siteTypes.BLOG'), exact: true })
    .click();
  await page
    .getByRole('textbox', { name: tOnboarding('nameLabel') })
    .fill(name);
  await clickContinue(page);

  await page
    .getByRole('textbox', { name: tOnboarding('siteAddressLabel') })
    .fill(slug);
  await expect(page.getByRole('status')).toHaveText(
    startsWith(ADDRESS_AVAILABLE),
    { timeout: ADDRESS_CHECK_TIMEOUT_MS },
  );
  await clickContinue(page);

  await clickContinue(page);

  await page.getByRole('checkbox', { name: ACCEPT_TERMS, exact: true }).check();
  await page
    .getByRole('button', { name: tOnboarding('createSite'), exact: true })
    .click();
};
