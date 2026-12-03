import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';

const tOwnerHome = makeEnTranslator('ownerHomePage');
const tGetStarted = makeEnTranslator('getStartedCard');
const OPEN_SITE_LINK = `${tGetStarted('openSite')} ${makeEnTranslator('externalLink')('newTabHint')}`;

export const waitForSiteSetup = async (page: Page, timeout: number) => {
  const failed = page.getByText(tOwnerHome('siteSetupFailedTitle'));
  const live = page.getByText(tGetStarted('liveTitle'));

  await expect
    .poll(async () => (await failed.isVisible()) || (await live.isVisible()), {
      timeout,
    })
    .toBe(true);
  await expect(failed).toBeHidden();
  await expect(live).toBeVisible();
  await expect(page.getByText(tOwnerHome('siteSetupCardTitle'))).toBeHidden();
};

export const readLiveSiteDomain = async (page: Page) => {
  const href = await page
    .getByRole('region', { name: tGetStarted('title'), exact: true })
    .getByRole('link', { name: OPEN_SITE_LINK, exact: true })
    .getAttribute('href');
  if (!href) {
    throw new Error('The Get started card has no site link.');
  }
  return new URL(href).host;
};
