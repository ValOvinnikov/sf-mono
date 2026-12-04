import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { findTenant, manageLinkByDomain } from './helpers/find-tenant';
import { qaAdminSessionToken, qaScratchOwner } from './helpers/qa-env';
import { nextPostResponse } from './helpers/server-action';
import { test } from './helpers/test';

const tPinned = makeEnTranslator('pinnedTenants');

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
  const tenant = await findTenant(
    page,
    domain,
    manageLinkByDomain(page, domain),
  );
  if (!tenant) {
    throw new Error(`No tenant serves ${domain}.`);
  }

  const { name } = tenant;
  const row = page.getByRole('row').filter({ hasText: domain });
  const pinToggle = row.getByRole('button', {
    name: tPinned('pinAriaLabel', { name }),
    exact: true,
  });
  const unpinToggle = row.getByRole('button', {
    name: tPinned('unpinAriaLabel', { name }),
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
