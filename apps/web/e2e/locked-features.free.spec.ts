import { expect, test } from '@playwright/test';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import { QA_GROWTH_MODULE_PAGE } from '@shinefold/config/starter-content/qa-module-page-list';
import SITE_MESSAGES from '@shinefold/config/voice/site-messages.en.json' with { type: 'json' };
import { SITE_FOOTER_TEST_ID } from '@web/constants/footer';
import { SMOKE_ENV } from '@web/constants/smoke-env';
import { STATS_MODULE_TEST_ID_PREFIX } from '@web/constants/stats';

import {
  QA_FIRST_POST_SLUG,
  QA_GROWTH_MODULE_ID,
  QA_GROWTH_MODULE_PATH,
} from './helpers/qa-fixture';
import { requireSmokeEnv } from './helpers/require-smoke-env';

const { bookmarkButton, siteFooter } = SITE_MESSAGES;

test.describe('Free plan', () => {
  test.beforeAll(() => {
    requireSmokeEnv(SMOKE_ENV.SMOKE_FREE_URL);
  });

  test('carries the Powered by mark in the footer', async ({ page }) => {
    await page.goto(routes.home());

    await expect(
      page
        .getByTestId(SITE_FOOTER_TEST_ID)
        .getByRole('link')
        .filter({ hasText: siteFooter.poweredByLabel }),
    ).toBeVisible();
  });

  test('offers no bookmark on a post', async ({ page }) => {
    await page.goto(routes.post(QA_FIRST_POST_SLUG));

    await expect(page.getByRole('article')).toBeVisible();
    await expect(
      page.getByRole('button', { name: bookmarkButton.saveAriaLabel }),
    ).toHaveCount(0);
  });

  test('has no bookmarks page', async ({ page }) => {
    const response = await page.goto(routes.bookmarks());

    expect(response?.status()).toBe(HTTP_STATUS.NOT_FOUND);
  });

  test('leaves a Growth module out of the page that holds it', async ({
    page,
  }) => {
    const response = await page.goto(QA_GROWTH_MODULE_PATH);

    expect(response?.status()).toBe(HTTP_STATUS.OK);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: QA_GROWTH_MODULE_PAGE.title,
      }),
    ).toBeVisible();
    await expect(
      page.getByTestId(`${STATS_MODULE_TEST_ID_PREFIX}${QA_GROWTH_MODULE_ID}`),
    ).toHaveCount(0);
  });
});
