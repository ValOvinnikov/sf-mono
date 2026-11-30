import { expect } from '@playwright/test';

import { messages } from './helpers/messages';
import { qaGrowthOwner } from './helpers/qa-env';
import { test } from './helpers/test';

test('an owner opens the dashboard of their own site', async ({
  page,
  openOwnerDashboard,
}) => {
  const owner = qaGrowthOwner();
  await openOwnerDashboard(owner);

  await expect(page).toHaveTitle(
    messages.pageMetadata.titleTemplate.replace(
      '%s',
      messages.pageMetadata.ownerHome,
    ),
  );
  await expect(
    page.getByRole('link').filter({ hasText: owner.domain }).first(),
  ).toBeVisible();
});
