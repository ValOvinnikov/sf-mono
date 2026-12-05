import { PagesPanelMemoryProvider } from '@platform/components/features/content-editor/pages-panel';
import { resolveIsPagesPanelHidden } from '@platform/server/content-editor/resolve-is-pages-panel-hidden';
import type { IWithChildren } from '@shinefold/config/react';

export default async function ContentPagesLayout({ children }: IWithChildren) {
  return (
    <PagesPanelMemoryProvider
      isInitiallyHidden={await resolveIsPagesPanelHidden()}
    >
      {children}
    </PagesPanelMemoryProvider>
  );
}
