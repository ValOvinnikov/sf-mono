import { VoicePageContent } from '@platform/components/features/voice/voice-page-content';
import { resolveGatedDashboardTenant } from '@platform/server/auth/resolve-gated-dashboard-tenant';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { renderTenantScopedPage } from '@platform/server/tenant-pages/render-tenant-scoped-page';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('voice');
}

export default async function DashboardVoicePage() {
  return renderTenantScopedPage(
    resolveGatedDashboardTenant('voice'),
    VoicePageContent,
  );
}
