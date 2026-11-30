import { expect, test } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';

import { collectConsoleErrors } from './helpers/collect-console-errors';

test.describe('home page', () => {
  test('renders with a 200 response and no console errors', async ({
    page,
  }) => {
    const consoleErrors = collectConsoleErrors(page);

    const response = await page.goto(routes.home());

    expect(response?.status()).toBe(HTTP_STATUS.OK);
    await expect(page.locator('body')).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
