import { expect, type Locator, type Page, test } from '@playwright/test';
import { QA_DOCUMENT_IDS } from '@shinefold/config/starter-content/qa-document-ids';
import SITE_MESSAGES from '@shinefold/config/voice/site-messages.en.json' with { type: 'json' };

import { QA_NEWSLETTER_PATH } from './helpers/qa-fixture';

const RESEND_DELIVERED_TEST_ADDRESS = 'delivered@resend.dev';
const INVALID_EMAIL = 'not-an-email';

const { newsletterForm } = SITE_MESSAGES;

const submitSignup = async (page: Page, email: string): Promise<Locator> => {
  await page.goto(QA_NEWSLETTER_PATH);

  const signup = page.getByTestId(
    `newsletter-module-${QA_DOCUMENT_IDS.NEWSLETTER}`,
  );
  await signup
    .getByRole('textbox', { name: newsletterForm.emailAriaLabel })
    .fill(email);
  await signup
    .getByRole('button', { name: newsletterForm.submitLabel })
    .click();

  return signup;
};

test.describe('newsletter sign-up', () => {
  test('rejects an invalid address without sending', async ({ page }) => {
    const signup = await submitSignup(page, INVALID_EMAIL);

    await expect(signup.getByText(newsletterForm.errorInvalid)).toBeVisible();
  });

  test('asks the reader to confirm from their inbox', async ({ page }) => {
    test.skip(
      Boolean(process.env['CI']),
      'Vercel BotID blocks headless sign-ups in CI',
    );

    const signup = await submitSignup(page, RESEND_DELIVERED_TEST_ADDRESS);

    await expect(signup.getByText(newsletterForm.successMessage)).toBeVisible();
  });
});
