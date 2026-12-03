import { expect, type Page, test } from '@playwright/test';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_NATIVE_LABEL,
} from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import SITE_MESSAGES from '@shinefold/config/voice/site-messages.en.json' with { type: 'json' };
import NL_SITE_MESSAGES from '@shinefold/config/voice/site-messages.nl.json' with { type: 'json' };

const pickLanguage = async (
  page: Page,
  switcherLabel: string,
  language: string,
) => {
  await page
    .getByRole('navigation', { name: switcherLabel })
    .getByRole('button')
    .click();
  await page
    .getByRole('menu', { name: switcherLabel })
    .getByRole('menuitem', { name: language })
    .click();
};

test.describe('language switch', () => {
  test('moves the reader to the Dutch site and back', async ({ page }) => {
    await page.goto(routes.home());

    await pickLanguage(
      page,
      SITE_MESSAGES.languageSwitcher.ariaLabel,
      LOCALE_NATIVE_LABEL.NL,
    );

    await expect(page).toHaveURL(`/${LOCALE_BCP47_TAGS.NL}`);
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      LOCALE_BCP47_TAGS.NL,
    );

    await pickLanguage(
      page,
      NL_SITE_MESSAGES.languageSwitcher.ariaLabel,
      LOCALE_NATIVE_LABEL.EN,
    );

    await expect(page).toHaveURL(routes.home());
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      LOCALE_BCP47_TAGS.EN,
    );
  });
});
