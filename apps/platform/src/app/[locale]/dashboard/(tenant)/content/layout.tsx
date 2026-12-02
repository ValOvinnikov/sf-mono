import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';

type TProps = {
  children: React.ReactNode;
};

export default async function DashboardContentLayout({ children }: TProps) {
  await requireDashboardContentEditor();

  return children;
}
