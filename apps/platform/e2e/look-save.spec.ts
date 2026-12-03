import { expect } from '@playwright/test';

import { openLookRow, saveLook } from './helpers/look';
import { messages } from './helpers/messages';
import { qaScratchOwner, qaSiteUrl } from './helpers/qa-env';
import { openSidebarPage, test } from './helpers/test';
import { startsWith } from './helpers/text-match';

const { lookForm: LOOK_FORM } = messages;

const SITE_REVALIDATION_TIMEOUT_MS = 30_000;

test('a saved brand name reaches the site header', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  const owner = qaScratchOwner();
  const brandName = `QA brand ${Date.now()}`;
  await openOwnerDashboard(owner);
  await openSidebarPage(page, messages.navSections.look);
  await openLookRow(page, LOOK_FORM.brandHeading);
  const brandNameInput = page.getByRole('textbox', {
    name: startsWith(LOOK_FORM.brandNameLabel),
  });
  const savedBrandName = await brandNameInput.inputValue();

  try {
    await brandNameInput.fill(brandName);
    await saveLook(page);

    const site = await context.newPage();
    await expect(async () => {
      await site.goto(qaSiteUrl(owner.domain));
      await expect(site.getByRole('banner')).toContainText(brandName);
    }).toPass({ timeout: SITE_REVALIDATION_TIMEOUT_MS });
  } finally {
    if ((await brandNameInput.inputValue()) !== savedBrandName) {
      await brandNameInput.fill(savedBrandName);
      await saveLook(page);
    }
  }
});
