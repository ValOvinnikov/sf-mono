import { adminRoutes } from '@platform/utils/routes/routes';

import type { TFoundTenant } from './find-tenant';
import { messages } from './messages';
import type { TCatalogPage } from './owner-page-catalog';

const { pageMetadata: PAGE } = messages;

type TTenantCatalogPage = {
  name: string;
  path: (tenantId: string) => string;
  heading: (tenant: TFoundTenant) => string;
};

export const platformPages = {
  tenants: {
    name: PAGE.tenants,
    path: adminRoutes.tenants(),
    heading: messages.tenantsView.title,
  },
  addTenant: {
    name: PAGE.addTenant,
    path: adminRoutes.newTenant(),
    heading: messages.addTenantWizard.heading,
  },
  admins: {
    name: PAGE.adminsPage,
    path: adminRoutes.admins(),
    heading: messages.adminsView.title,
  },
  blockedSignups: {
    name: PAGE.blockedSignupsPage,
    path: adminRoutes.blockedSignups(),
    heading: messages.blockedSignupsView.title,
  },
  dataRequests: {
    name: PAGE.dataRequestsPage,
    path: adminRoutes.dataRequests(),
    heading: messages.dataRequestView.title,
  },
  findings: {
    name: PAGE.findings,
    path: adminRoutes.findings(),
    heading: messages.findingsView.title,
  },
  releases: {
    name: PAGE.releases,
    path: adminRoutes.releases(),
    heading: messages.releasesView.title,
  },
} satisfies Record<string, TCatalogPage>;

const asTenantCatalog = <TKey extends string>(
  pages: Record<TKey, TTenantCatalogPage>,
) => pages;

export const tenantPages = asTenantCatalog({
  overview: {
    name: PAGE.tenantOverview,
    path: adminRoutes.tenantOverview,
    heading: ({ name }) => name,
  },
  activity: {
    name: PAGE.tenantActivity,
    path: adminRoutes.tenantActivity,
    heading: () => messages.tenantActivityPage.title,
  },
  provisioning: {
    name: PAGE.tenantProvisioning,
    path: adminRoutes.tenantProvisioning,
    heading: () => messages.provisioningStatusView.pageTitle,
  },
  billing: {
    name: PAGE.tenantBilling,
    path: adminRoutes.tenantBilling,
    heading: () => messages.billingPage.title,
  },
  danger: {
    name: PAGE.tenantDanger,
    path: adminRoutes.tenantDanger,
    heading: () => messages.tenantDangerPage.title,
  },
});
