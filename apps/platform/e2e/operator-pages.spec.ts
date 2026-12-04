import { adminRoutes } from '@platform/utils/routes/routes';
import type { Page } from '@playwright/test';

import { expectPageRenders } from './helpers/expect-page-renders';
import {
  findTenant,
  manageLinkByDomain,
  type TFoundTenant,
} from './helpers/find-tenant';
import { messages } from './helpers/messages';
import { qaScratchOwner, qaOperatorSessionToken } from './helpers/qa-env';
import { test } from './helpers/test';

const { pageMetadata: PAGE } = messages;

const PLATFORM_PAGES = [
  {
    name: PAGE.tenants,
    path: adminRoutes.tenants(),
    heading: messages.tenantsView.title,
  },
  {
    name: PAGE.addTenant,
    path: adminRoutes.newTenant(),
    heading: messages.addTenantWizard.heading,
  },
  {
    name: PAGE.adminsPage,
    path: adminRoutes.admins(),
    heading: messages.adminsView.title,
  },
  {
    name: PAGE.blockedSignupsPage,
    path: adminRoutes.blockedSignups(),
    heading: messages.blockedSignupsView.title,
  },
  {
    name: PAGE.dataRequestsPage,
    path: adminRoutes.dataRequests(),
    heading: messages.dataRequestView.title,
  },
  {
    name: PAGE.findings,
    path: adminRoutes.findings(),
    heading: messages.findingsView.title,
  },
  {
    name: PAGE.releases,
    path: adminRoutes.releases(),
    heading: messages.releasesView.title,
  },
];

const TENANT_PAGES = [
  {
    name: PAGE.tenantOverview,
    path: adminRoutes.tenantOverview,
    heading: ({ name }: TFoundTenant) => name,
  },
  {
    name: PAGE.tenantActivity,
    path: adminRoutes.tenantActivity,
    heading: () => messages.tenantActivityPage.title,
  },
  {
    name: PAGE.tenantProvisioning,
    path: adminRoutes.tenantProvisioning,
    heading: () => messages.provisioningStatusView.pageTitle,
  },
  {
    name: PAGE.tenantBilling,
    path: adminRoutes.tenantBilling,
    heading: () => messages.billingPage.title,
  },
  {
    name: PAGE.tenantDanger,
    path: adminRoutes.tenantDanger,
    heading: () => messages.tenantDangerPage.title,
  },
];

const findScratchTenant = async (page: Page): Promise<TFoundTenant> => {
  const { domain } = qaScratchOwner();
  const tenant = await findTenant(
    page,
    domain,
    manageLinkByDomain(page, domain),
  );
  if (!tenant) {
    throw new Error(`No tenant serves ${domain}.`);
  }
  return tenant;
};

test.beforeEach(async ({ signIn }) => {
  await signIn(qaOperatorSessionToken());
});

for (const { name, path, heading } of PLATFORM_PAGES) {
  test(`the operator ${name} page renders with no console errors`, async ({
    page,
  }) => {
    await expectPageRenders(page, path, heading);
  });
}

for (const { name, path, heading } of TENANT_PAGES) {
  test(`the Scratch tenant's ${name} page renders with no console errors`, async ({
    page,
  }) => {
    const tenant = await findScratchTenant(page);

    await expectPageRenders(page, path(tenant.id), heading(tenant));
  });
}
