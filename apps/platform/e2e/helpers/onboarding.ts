import { expect, type Page } from '@playwright/test';

import { messages } from './messages';
import { startsWith } from './text-match';

const { onboardingForm: ONBOARDING, termsAcceptance: TERMS } = messages;
const ACCEPT_TERMS_LEAD = TERMS.acceptTerms.replace(/<.*/, '');
const ADDRESS_AVAILABLE_LEAD = ONBOARDING.siteAddressAvailable.replace(
  /<.*/,
  '',
);
const ADDRESS_CHECK_TIMEOUT_MS = 15_000;

export type TQaSite = {
  name: string;
  slug: string;
};

const clickContinue = async (page: Page) => {
  await page
    .getByRole('button', { name: ONBOARDING.continue, exact: true })
    .click();
};

export const createSiteThroughWizard = async (
  page: Page,
  { name, slug }: TQaSite,
) => {
  await page.getByRole('combobox', { name: ONBOARDING.siteTypeLabel }).click();
  await page
    .getByRole('option', { name: ONBOARDING.siteTypes.BLOG, exact: true })
    .click();
  await page.getByRole('textbox', { name: ONBOARDING.nameLabel }).fill(name);
  await clickContinue(page);

  await page
    .getByRole('textbox', { name: ONBOARDING.siteAddressLabel })
    .fill(slug);
  await expect(
    page.getByRole('status').filter({ hasText: ADDRESS_AVAILABLE_LEAD }),
  ).toBeVisible({ timeout: ADDRESS_CHECK_TIMEOUT_MS });
  await clickContinue(page);

  await clickContinue(page);

  await page
    .getByRole('checkbox', { name: startsWith(ACCEPT_TERMS_LEAD) })
    .check();
  await page
    .getByRole('button', { name: ONBOARDING.createSite, exact: true })
    .click();
};
