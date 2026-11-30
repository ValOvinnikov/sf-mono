import { expect, type Page } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';

import { collectConsoleErrors } from './collect-console-errors';

export const expectPageRenders = async (
  page: Page,
  url: string,
): Promise<void> => {
  const consoleErrors = collectConsoleErrors(page);

  const response = await page.goto(url);

  expect(response?.status()).toBe(HTTP_STATUS.OK);
  await expect(page.locator('body')).toBeVisible();
  expect(consoleErrors).toEqual([]);
};
