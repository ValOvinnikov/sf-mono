import { FeaturesPageContent } from '@platform/components/features/capabilities/features-page-content';
import { resolveGatedDashboardTenant } from '@platform/server/auth/resolve-gated-dashboard-tenant';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { renderTenantScopedPage } from '@platform/server/tenant-pages/render-tenant-scoped-page';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('features');
}

export default async function DashboardFeaturesPage() {
  return renderTenantScopedPage(
    resolveGatedDashboardTenant('features'),
    FeaturesPageContent,
  );
}
