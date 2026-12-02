import { requireContentEditor } from '@platform/server/auth/require-content-editor';

type TProps = {
  children: React.ReactNode;
  params: Promise<{ tenantId: string }>;
};

export default async function TenantContentLayout({
  children,
  params,
}: TProps) {
  const { tenantId } = await params;
  await requireContentEditor(tenantId);

  return children;
}
