import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { redirectToFirstTemplate } from '@platform/server/content-editor/redirect-to-first-template';
import { adminRoutes } from '@platform/utils/routes/routes';

export default async function DashboardContentTemplatesPage() {
  const { tenant } = await requireDashboardContentEditor();

  return redirectToFirstTemplate(
    tenant,
    adminRoutes.dashboardContent(CONTENT_SECTION.TEMPLATES),
  );
}
