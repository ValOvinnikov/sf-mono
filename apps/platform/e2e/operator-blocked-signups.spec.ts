import { makeEnTranslator } from '@platform/testing/en-translator';
import { adminRoutes } from '@platform/utils/routes/routes';
import { expect, type Page } from '@playwright/test';

import { confirmDialog, expectToast } from './helpers/content-editor';
import { messages } from './helpers/messages';
import { qaOperatorSessionToken } from './helpers/qa-env';
import { test } from './helpers/test';
import { startsWith } from './helpers/text-match';

const QA_BLOCKED_DOMAIN = 'qa-blocked.shinefold.test';
const QA_BLOCK_REASON = 'QA flow spec';

const tAddDomain = makeEnTranslator('addBlockedDomainCard');
const tRemoveBlock = makeEnTranslator('removeBlockedIdentityControl');

const blockedDomainRow = (page: Page) =>
  page.getByRole('row').filter({ hasText: QA_BLOCKED_DOMAIN });

const removeBlockTrigger = (page: Page) =>
  page.getByRole('button', {
    name: tRemoveBlock('triggerAriaLabel', { value: QA_BLOCKED_DOMAIN }),
    exact: true,
  });

const openBlockedSignups = async (page: Page) => {
  await page.goto(adminRoutes.blockedSignups());
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: messages.blockedSignupsView.title,
    }),
  ).toBeVisible();
};

const removeBlock = async (page: Page) => {
  await removeBlockTrigger(page).click();
  await confirmDialog(
    page,
    tRemoveBlock('dialogTitle'),
    tRemoveBlock('confirmButton'),
  );
  await expect(blockedDomainRow(page)).toBeHidden();
};

const removeLeftoverBlock = async (page: Page) => {
  await openBlockedSignups(page);
  if (await removeBlockTrigger(page).isVisible()) {
    await removeBlock(page);
  }
};

test.beforeEach(async ({ page, signIn }) => {
  await signIn(qaOperatorSessionToken());
  await removeLeftoverBlock(page);
});

test.afterEach(async ({ page }) => {
  await removeLeftoverBlock(page);
});

test('an operator blocks a sign-up domain and removes the block', async ({
  page,
}) => {
  await page
    .getByRole('textbox', { name: startsWith(tAddDomain('domainLabel')) })
    .fill(QA_BLOCKED_DOMAIN);
  await page
    .getByRole('textbox', { name: startsWith(tAddDomain('reasonLabel')) })
    .fill(QA_BLOCK_REASON);
  await page
    .getByRole('button', { name: tAddDomain('blockSubmit'), exact: true })
    .click();

  await expectToast(page, tAddDomain('domainBlocked'));
  await page.reload();
  await expect(blockedDomainRow(page)).toBeVisible();

  await removeBlock(page);
  await page.reload();
  await expect(blockedDomainRow(page)).toBeHidden();
});
