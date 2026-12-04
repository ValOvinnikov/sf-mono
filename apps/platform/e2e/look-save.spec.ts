import { expect } from '@playwright/test';

import { openLookRow } from './helpers/look';
import { messages } from './helpers/messages';
import { expectSiteToShow } from './helpers/public-site';
import { qaScratchOwner, qaSiteUrl } from './helpers/qa-env';
import { saveSettings } from './helpers/settings-form';
import { openSidebarPage, test } from './helpers/test';
import { startsWith } from './helpers/text-match';

const { lookForm: LOOK_FORM } = messages;

test('a saved brand name reaches the site header', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  const owner = qaScratchOwner();
  const brandName = `QA brand ${Date.now()}`;
  await openOwnerDashboard(owner);
  await openSidebarPage(page, messages.navSections.look);
  const openBrandRow = () => openLookRow(page, LOOK_FORM.brandHeading);
  await openBrandRow();
  const brandNameInput = page.getByRole('textbox', {
    name: startsWith(LOOK_FORM.brandNameLabel),
  });
  const savedBrandName = await brandNameInput.inputValue();

  try {
    await brandNameInput.fill(brandName);
    await saveSettings(page);

    await expectSiteToShow(context, qaSiteUrl(owner.domain), (site) =>
      expect(site.getByRole('banner')).toContainText(brandName),
    );
  } finally {
    await page.reload();
    await openBrandRow();
    if ((await brandNameInput.inputValue()) !== savedBrandName) {
      await brandNameInput.fill(savedBrandName);
      await saveSettings(page);
    }
  }
});
