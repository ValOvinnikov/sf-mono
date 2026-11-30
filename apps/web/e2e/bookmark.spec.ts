import { expect, test } from '@playwright/test';
import { routes } from '@shinefold/config/routes';
import SITE_MESSAGES from '@shinefold/config/voice/site-messages.en.json' with { type: 'json' };

import { QA_FIRST_POST_SLUG } from './helpers/qa-fixture';
import { signInReader } from './helpers/sign-in-reader';

const { bookmarkButton, bookmarksPage } = SITE_MESSAGES;
const POST_PATH = routes.post(QA_FIRST_POST_SLUG);

test.describe('reader bookmark', () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await signInReader(context, baseURL ?? '');
  });

  test('saves a post, lists it on the bookmarks page and removes it', async ({
    page,
  }) => {
    await page.goto(POST_PATH);

    const savedToggle = page.getByRole('button', {
      name: bookmarkButton.removeAriaLabel,
    });
    if (await savedToggle.isVisible()) {
      await savedToggle.click();
    }

    await page
      .getByRole('button', { name: bookmarkButton.saveAriaLabel })
      .click();
    await expect(
      page.getByRole('button', {
        name: bookmarkButton.removeAriaLabel,
        pressed: true,
      }),
    ).toBeVisible();

    await page.goto(routes.bookmarks());
    await expect(
      page.getByRole('heading', { level: 1, name: bookmarksPage.title }),
    ).toBeVisible();
    await expect(page.locator(`a[href="${POST_PATH}"]`).first()).toBeVisible();

    await page.goto(POST_PATH);
    await savedToggle.click();
    await expect(
      page.getByRole('button', {
        name: bookmarkButton.saveAriaLabel,
        pressed: false,
      }),
    ).toBeVisible();
  });
});
