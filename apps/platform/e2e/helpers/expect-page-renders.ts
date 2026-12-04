import { expect, type Locator, type Page } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { isString } from '@shinefold/utils/primitives';

export const expectPageRenders = async (
  page: Page,
  path: string,
  landmark: string | Locator,
): Promise<void> => {
  const pageErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      pageErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  const response = await page.goto(path, { waitUntil: 'networkidle' });

  expect(response?.status()).toBe(HTTP_STATUS.OK);
  await expect(
    isString(landmark)
      ? page.getByRole('heading', { level: 1, name: landmark })
      : landmark,
  ).toBeVisible();
  expect(pageErrors).toEqual([]);
};
