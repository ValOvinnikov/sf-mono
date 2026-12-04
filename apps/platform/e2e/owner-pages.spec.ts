import { adminRoutes } from '@platform/utils/routes/routes';

import { expectPageRenders } from './helpers/expect-page-renders';
import { messages } from './helpers/messages';
import { ownerPages } from './helpers/owner-page-catalog';
import { qaGrowthOwner } from './helpers/qa-env';
import { test } from './helpers/test';

const { pageMetadata: PAGE } = messages;

test(`an owner's ${PAGE.ownerHome} page renders with no console errors`, async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaGrowthOwner());

  await expectPageRenders(
    page,
    adminRoutes.dashboard(),
    page.getByText(messages.ownerHomePage.description),
  );
});

for (const { name, path, heading } of Object.values(ownerPages)) {
  test(`an owner's ${name} page renders with no console errors`, async ({
    page,
    openOwnerDashboard,
  }) => {
    await openOwnerDashboard(qaGrowthOwner());

    await expectPageRenders(page, path, heading);
  });
}
