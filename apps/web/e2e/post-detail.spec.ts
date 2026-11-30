import { expect, test } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import { QA_DOCUMENT_IDS } from '@shinefold/config/starter-content/qa-document-ids';

import { collectConsoleErrors } from './helpers/collect-console-errors';
import { QA_FIRST_POST_SLUG, QA_SECOND_POST_SLUG } from './helpers/qa-fixture';

const RELATED_READING_TEST_ID = `post-related-module-${QA_DOCUMENT_IDS.POST_RELATED}`;

test.describe('post page', () => {
  test('renders the article with a 200 response and no console errors', async ({
    page,
  }) => {
    const consoleErrors = collectConsoleErrors(page);

    const response = await page.goto(routes.post(QA_FIRST_POST_SLUG));

    expect(response?.status()).toBe(HTTP_STATUS.OK);
    const article = page.getByRole('article');
    await expect(article).toBeVisible();
    await expect(article.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByTestId(RELATED_READING_TEST_ID)).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test('shows related reading on a post that has the module', async ({
    page,
  }) => {
    await page.goto(routes.post(QA_SECOND_POST_SLUG));

    const relatedReading = page.getByTestId(RELATED_READING_TEST_ID);
    await expect(relatedReading).toBeVisible();
    await expect(relatedReading.getByRole('link').first()).toBeVisible();
  });
});
