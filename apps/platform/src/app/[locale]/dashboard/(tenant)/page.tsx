import { OwnerHomeView } from '@platform/components/features/tenants/owner-home-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { resolveDashboardTenant } from '@platform/server/auth/resolve-dashboard-tenant';
import { canOfferUpgrade } from '@platform/server/billing/can-offer-upgrade';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { getStartedFor } from '@platform/server/onboarding/get-started-for';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { getDomainVerificationStatus } from '@platform/server/provisioning/get-domain-verification-status';
import { siteSetupFor } from '@platform/server/provisioning/site-setup-for';
import { sampleContentFor } from '@platform/server/sample-content/sample-content-for';
import { canManageSubscribers } from '@platform/server/subscribers/can-manage-subscribers';
import { canEditContent } from '@platform/utils/can-edit-content/can-edit-content';
import { adminRoutes } from '@platform/utils/routes/routes';
import { queries } from '@shinefold/db';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('ownerHome');
}

export default async function DashboardOverviewPage() {
  const context = await resolveDashboardTenant();
  const { tenant, viewer, membership } = context;

  const domainVerificationStatus = getDomainVerificationStatus(
    tenant.primaryDomain,
  );
  const [owner, getStarted, hasSubscribers] = await Promise.all([
    queries.memberships.getTenantOwnerMembership(tenant.id),
    getStartedFor(tenant, viewer),
    canManageSubscribers(context),
  ]);
  const postsTarget = {
    tenantId: tenant.id,
    section: CONTENT_SECTION.POSTS,
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
  };
  const firstPostStart = getStarted?.isPostgresContent
    ? {
        target: postsTarget,
        authorPrompt: await loadAuthorPrompt(context, postsTarget),
      }
    : undefined;

  return (
    <OwnerHomeView
      tenant={tenant}
      domainVerificationStatus={domainVerificationStatus}
      owner={owner}
      firstRun={{
        siteSetup: siteSetupFor(tenant, viewer),
        getStarted,
        firstPostStart,
        sampleContent: sampleContentFor(tenant, viewer),
      }}
      canUpgrade={canOfferUpgrade(tenant, viewer)}
      canManage={viewer.canManage}
      usage={{
        links: {
          languages: adminRoutes.dashboardLanguages(),
          team: viewer.canManage ? adminRoutes.dashboardTeam() : undefined,
          subscribers: hasSubscribers
            ? adminRoutes.dashboardSubscribers()
            : undefined,
          media: canEditContent(tenant.contentSource, membership.role)
            ? adminRoutes.dashboardMedia()
            : undefined,
        },
        hasPlansFooter: viewer.isOwner,
      }}
    />
  );
}
