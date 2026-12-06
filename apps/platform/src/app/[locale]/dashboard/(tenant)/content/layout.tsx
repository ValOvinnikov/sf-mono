import { EditorPreviewMemoryProvider } from '@platform/components/features/content-editor/editor-preview-memory';
import { CONTENT_PREVIEW_HIDDEN_COOKIE } from '@platform/constants/preview';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { readPersistentFlag } from '@platform/server/persistent-flag/read-persistent-flag';
import type { IWithChildren } from '@shinefold/config/react';

export default async function DashboardContentLayout({
  children,
}: IWithChildren) {
  await requireDashboardContentEditor();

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
