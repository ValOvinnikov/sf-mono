import { SIGN_IN_PATH } from '@platform/utils/routes/routes';
import { expect, type Page } from '@playwright/test';

import { messages } from './messages';

const pageHeading = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name, exact: true });

export const expectPageRefused = async (
  page: Page,
  path: string,
  heading: string,
) => {
  await page.goto(path);

  await expect(pageHeading(page, messages.notFoundPage.heading)).toBeVisible();
  await expect(pageHeading(page, heading)).toHaveCount(0);
};

export const expectSentToSignIn = async (page: Page, path: string) => {
  await page.goto(path);

  await expect(page).toHaveURL(({ pathname }) => pathname === SIGN_IN_PATH);
  await expect(pageHeading(page, messages.signInPage.heading)).toBeVisible();
};

export const expectSidebarOmits = async (
  page: Page,
  labels: readonly string[],
) => {
  const sidebar = page.getByRole('complementary', {
    name: messages.sidebar.ariaLabel,
  });

  await expect(sidebar).toBeVisible();
  for (const label of labels) {
    await expect(
      sidebar.getByRole('link', { name: label, exact: true }),
    ).toHaveCount(0);
  }
};
