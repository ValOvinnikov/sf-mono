import { EditorPreviewMemoryProvider } from '@platform/components/features/content-editor/editor-preview-memory';
import { CONTENT_PREVIEW_HIDDEN_COOKIE } from '@platform/constants/preview';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { readPersistentFlag } from '@platform/server/persistent-flag/read-persistent-flag';
import type { IWithChildren } from '@shinefold/config/react';

type TProps = IWithChildren & {
  params: Promise<{ tenantId: string }>;
};

export default async function TenantContentLayout({
  children,
  params,
}: TProps) {
  const { tenantId } = await params;
  await requireContentEditor(tenantId);

  return (
    <EditorPreviewMemoryProvider
      isInitiallyHidden={await readPersistentFlag(
        CONTENT_PREVIEW_HIDDEN_COOKIE,
      )}
    >
      {children}
    </EditorPreviewMemoryProvider>
  );
}
