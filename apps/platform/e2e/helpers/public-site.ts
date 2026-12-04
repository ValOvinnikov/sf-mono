import { expect, type BrowserContext, type Page } from '@playwright/test';

export const SITE_REVALIDATION_TIMEOUT_MS = 60_000;

export const expectSiteToShow = async (
  context: BrowserContext,
  url: string,
  expectation: (site: Page) => Promise<void>,
) => {
  const site = await context.newPage();
  await expect(async () => {
    await site.goto(url);
    await expectation(site);
  }).toPass({ timeout: SITE_REVALIDATION_TIMEOUT_MS });
};

export const expectHeadingText = (site: Page, heading: string) =>
  expect(site.getByText(heading, { exact: true })).toBeVisible();
