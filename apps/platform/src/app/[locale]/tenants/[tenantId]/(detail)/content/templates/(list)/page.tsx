import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { redirectToFirstTemplate } from '@platform/server/content-editor/redirect-to-first-template';
import { adminRoutes } from '@platform/utils/routes/routes';

type TProps = {
  params: Promise<{ tenantId: string }>;
};

export default async function TenantContentTemplatesPage({ params }: TProps) {
  const { tenantId } = await params;
  const { tenant } = await requireContentEditor(tenantId);

  return redirectToFirstTemplate(
    tenant,
    adminRoutes.tenantContent(tenantId, CONTENT_SECTION.TEMPLATES),
  );
}
