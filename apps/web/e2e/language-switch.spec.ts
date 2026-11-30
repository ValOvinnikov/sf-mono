import { expect, test } from '@playwright/test';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_NATIVE_LABEL,
} from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import SITE_MESSAGES from '@shinefold/config/voice/site-messages.en.json' with { type: 'json' };

test.describe('language switch', () => {
  test('moves the reader to the Dutch site and back', async ({ page }) => {
    await page.goto(routes.home());

    const switcher = page.getByRole('navigation', {
      name: SITE_MESSAGES.languageSwitcher.ariaLabel,
    });
    await switcher.getByRole('button').click();
    await page.getByRole('link', { name: LOCALE_NATIVE_LABEL.NL }).click();

    await expect(page).toHaveURL(`/${LOCALE_BCP47_TAGS.NL}`);
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      LOCALE_BCP47_TAGS.NL,
    );

    await switcher.getByRole('button').click();
    await page.getByRole('link', { name: LOCALE_NATIVE_LABEL.EN }).click();

    await expect(page).toHaveURL(routes.home());
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      LOCALE_BCP47_TAGS.EN,
    );
  });
});
