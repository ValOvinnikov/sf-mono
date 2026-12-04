import { expect, type Page } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';

// A page titled with the tenant's own name, which no QA variable carries.
export const ANY_HEADING = /\S/;

export const expectPageRenders = async (
  page: Page,
  path: string,
  heading: string | RegExp,
): Promise<void> => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });

  const response = await page.goto(path);

  expect(response?.status()).toBe(HTTP_STATUS.OK);
  await expect(
    page.getByRole('heading', { level: 1, name: heading }),
  ).toBeVisible();
  expect(consoleErrors).toEqual([]);
};
