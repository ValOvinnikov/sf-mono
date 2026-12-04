import { pinLabelsFor } from '@platform/testing/pinned-tenants/pin-labels';
import { expect, type Locator, type Page } from '@playwright/test';

import { findScratchTenant, tenantRowByDomain } from './helpers/find-tenant';
import { qaAdminSessionToken, qaScratchOwner } from './helpers/qa-env';
import { nextPostResponse } from './helpers/server-action';
import { test } from './helpers/test';

const savePinToggle = async (page: Page, toggle: Locator) => {
  const saved = nextPostResponse(page);
  await toggle.click();
  await saved;
};

test('an admin pins a tenant from the tenants list and unpins it', async ({
  page,
  signIn,
}) => {
  const { domain } = qaScratchOwner();
  await signIn(qaAdminSessionToken());
  const { name } = await findScratchTenant(page);

  const { pinLabel, unpinLabel } = pinLabelsFor(name);
  const row = tenantRowByDomain(page, domain);
  const pinToggle = row.getByRole('button', { name: pinLabel, exact: true });
  const unpinToggle = row.getByRole('button', {
    name: unpinLabel,
    exact: true,
  });
  const pinnedTile = page.getByRole('listitem').filter({ hasText: domain });
  await expect(pinToggle.or(unpinToggle)).toBeVisible();
  const wasPinned = await unpinToggle.isVisible();

  try {
    if (wasPinned) {
      await savePinToggle(page, unpinToggle);
      await page.reload();
    }
    await expect(pinnedTile).toBeHidden();

    await savePinToggle(page, pinToggle);
    await page.reload();
    await expect(pinnedTile).toBeVisible();
    await expect(unpinToggle).toBeVisible();

    await savePinToggle(page, unpinToggle);
    await page.reload();
    await expect(pinnedTile).toBeHidden();
    await expect(pinToggle).toBeVisible();
  } finally {
    await page.reload();
    await expect(pinToggle.or(unpinToggle)).toBeVisible();
    const restoreToggle = wasPinned ? pinToggle : unpinToggle;
    if (await restoreToggle.isVisible()) {
      await savePinToggle(page, restoreToggle);
    }
  }
});
