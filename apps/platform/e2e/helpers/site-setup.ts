import { expect, type Page } from '@playwright/test';

import { messages } from './messages';

const { ownerHomePage: OWNER_HOME, getStartedCard: GET_STARTED } = messages;

export const waitForSiteSetup = async (page: Page, timeout: number) => {
  const failed = page.getByText(OWNER_HOME.siteSetupFailedTitle);
  const live = page.getByText(GET_STARTED.liveTitle);

  await expect
    .poll(async () => (await failed.isVisible()) || (await live.isVisible()), {
      timeout,
    })
    .toBe(true);
  await expect(failed).toBeHidden();
  await expect(live).toBeVisible();
  await expect(page.getByText(OWNER_HOME.siteSetupCardTitle)).toBeHidden();
};

export const readLiveSiteDomain = async (page: Page) => {
  const href = await page
    .getByRole('link', { name: GET_STARTED.openSite, exact: true })
    .getAttribute('href');
  if (!href) {
    throw new Error('The Get started card has no site link.');
  }
  return new URL(href).host;
};
