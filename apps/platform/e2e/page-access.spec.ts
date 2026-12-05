import { adminRoutes } from '@platform/utils/routes/routes';
import type { Page } from '@playwright/test';

import { expectPageRenders } from './helpers/expect-page-renders';
import { findScratchTenant } from './helpers/find-tenant';
import { messages } from './helpers/messages';
import { platformPages, tenantPages } from './helpers/operator-page-catalog';
import { ownerPages, type TCatalogPage } from './helpers/owner-page-catalog';
import {
  expectPageRefused,
  expectSentToSignIn,
  expectSidebarOmits,
} from './helpers/page-access';
import {
  qaAdminSessionToken,
  qaFreeOwner,
  qaPostgresEditor,
  qaReaderSessionToken,
} from './helpers/qa-env';
import { runEveryStep } from './helpers/run-every-step';
import { test } from './helpers/test';

const { navSections: NAV } = messages;

const SIGNED_IN_ONLY_PATHS = [adminRoutes.dashboard(), adminRoutes.tenants()];

const EDITOR_REFUSED_PAGES = [
  { page: ownerPages.look, navLabel: NAV.look },
  { page: ownerPages.voice, navLabel: NAV.voice },
  { page: ownerPages.features, navLabel: NAV.features },
  { page: ownerPages.team, navLabel: NAV.team },
  { page: ownerPages.billing, navLabel: NAV.billing },
];

const ADMIN_REFUSED_PAGES = [
  platformPages.admins,
  platformPages.blockedSignups,
  platformPages.releases,
];

const expectEveryPageRefused = (page: Page, pages: readonly TCatalogPage[]) =>
  runEveryStep(
    pages.map(
      ({ path, heading }) =>
        () =>
          expectPageRefused(page, path, heading),
    ),
  );

const expectEverySentToSignIn = (page: Page) =>
  runEveryStep(
    SIGNED_IN_ONLY_PATHS.map((path) => () => expectSentToSignIn(page, path)),
  );

test('a signed-out visitor is sent to sign in from the dashboard and the tenants list', async ({
  page,
}) => {
  await expectEverySentToSignIn(page);
});

test("a site reader's session is treated as signed out", async ({
  page,
  signIn,
}) => {
  await signIn(qaReaderSessionToken());

  await expectEverySentToSignIn(page);
});

test("an editor is refused the site's Look, Voice, Features, Team and Billing pages and the sidebar lists none of them", async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaPostgresEditor());

  await expectSidebarOmits(
    page,
    EDITOR_REFUSED_PAGES.map(({ navLabel }) => navLabel),
  );
  await expectEveryPageRefused(
    page,
    EDITOR_REFUSED_PAGES.map(({ page: refused }) => refused),
  );
});

test('a Free owner is refused Team and the sidebar does not list it', async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaFreeOwner());

  await expectSidebarOmits(page, [NAV.team]);
  await expectPageRefused(page, ownerPages.team.path, ownerPages.team.heading);
});

test("an admin is refused the super-admin pages and the Scratch tenant's Danger page, and still opens the tenants list", async ({
  page,
  signIn,
}) => {
  await signIn(qaAdminSessionToken());
  const tenant = await findScratchTenant(page);
  const { name, path, heading } = tenantPages.danger;

  await expectPageRenders(
    page,
    platformPages.tenants.path,
    platformPages.tenants.heading,
  );
  await expectEveryPageRefused(page, [
    ...ADMIN_REFUSED_PAGES,
    {
      name,
      path: path(tenant.id),
      heading: heading(tenant),
    },
  ]);
});
