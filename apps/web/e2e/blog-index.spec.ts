import { expect, test } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import { QA_POST_SLUGS } from '@shinefold/config/starter-content/qa-posts';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';

import { collectConsoleErrors } from './helpers/collect-console-errors';
import { QA_FIRST_POST_SLUG } from './helpers/qa-fixture';

const POST_LIST_TEST_ID = `post-list-module-${STARTER_DOCUMENT_IDS.BLOG_POST_LIST}`;

test.describe('blog index', () => {
  test('lists every fixture post with a 200 response and no console errors', async ({
    page,
  }) => {
    const consoleErrors = collectConsoleErrors(page);

    const response = await page.goto(routes.blogIndex());

    expect(response?.status()).toBe(HTTP_STATUS.OK);
    const postList = page.getByTestId(POST_LIST_TEST_ID);
    for (const slug of QA_POST_SLUGS) {
      await expect(
        postList.locator(`a[href="${routes.post(slug)}"]`).first(),
      ).toBeVisible();
    }
    expect(consoleErrors).toEqual([]);
  });

  test('opens a post from its card', async ({ page }) => {
    await page.goto(routes.blogIndex());

    await page
      .getByTestId(POST_LIST_TEST_ID)
      .locator(`a[href="${routes.post(QA_FIRST_POST_SLUG)}"]`)
      .first()
      .click();

    await expect(page).toHaveURL(routes.post(QA_FIRST_POST_SLUG));
    await expect(page.getByRole('article')).toBeVisible();
  });
});
