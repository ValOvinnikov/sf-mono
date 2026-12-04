import { adminRoutes } from '@platform/utils/routes/routes';
import { expect } from '@playwright/test';

import {
  expectDraftSaved,
  homeHeadingField,
  openHomePage,
  publishDocument,
} from './helpers/content-editor';
import { createSiteThroughWizard } from './helpers/onboarding';
import { qaSiteUrl } from './helpers/qa-env';
import { test } from './helpers/sign-up-site';
import { readLiveSiteDomain, waitForSiteSetup } from './helpers/site-setup';

const PROVISIONING_TIMEOUT_MS = 10 * 60_000;
const SITE_REVALIDATION_TIMEOUT_MS = 60_000;
const SPEC_TIMEOUT_MS =
  PROVISIONING_TIMEOUT_MS + SITE_REVALIDATION_TIMEOUT_MS + 2 * 60_000;

test('a new owner signs up and publishes a home page heading in one session', async ({
  page,
  context,
  signUpSite,
}) => {
  test.setTimeout(SPEC_TIMEOUT_MS);
  const heading = `QA heading ${Date.now()}`;

  await page.goto(adminRoutes.home());
  await expect(page).toHaveURL(new RegExp(`${adminRoutes.onboarding()}$`));
  await createSiteThroughWizard(page, signUpSite);

  await expect(page).toHaveURL(new RegExp(`${adminRoutes.dashboard()}$`));
  await waitForSiteSetup(page, PROVISIONING_TIMEOUT_MS);
  const domain = await readLiveSiteDomain(page);

  await openHomePage(page);
  await homeHeadingField(page).fill(heading);
  await expectDraftSaved(page);
  await publishDocument(page);

  const site = await context.newPage();
  await expect(async () => {
    await site.goto(qaSiteUrl(domain));
    await expect(site.getByText(heading, { exact: true })).toBeVisible();
  }).toPass({ timeout: SITE_REVALIDATION_TIMEOUT_MS });
});
