import { DraftPreviewFrame } from '@web/components/features/draft-preview/draft-preview-frame';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import { getPlatformOrigin } from '@web/server/draft-preview/get-platform-origin/get-platform-origin';

export default async function DraftPreviewLayout({
  children,
  params,
}: LayoutProps<'/[tenant]/[locale]/~preview'>) {
  await enterDraftPreview(params);
  const platformOrigin = getPlatformOrigin();

  return platformOrigin ? (
    <DraftPreviewFrame platformOrigin={platformOrigin}>
      {children}
    </DraftPreviewFrame>
  ) : (
    children
  );
}
