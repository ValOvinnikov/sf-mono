import { PagesPanelMemoryProvider } from '@platform/components/features/content-editor/pages-panel';
import { PAGES_PANEL_HIDDEN_COOKIE } from '@platform/constants/pages-panel';
import { readPersistentFlag } from '@platform/server/persistent-flag/read-persistent-flag';
import type { IWithChildren } from '@shinefold/config/react';

export default async function ContentPagesLayout({ children }: IWithChildren) {
  return (
    <PagesPanelMemoryProvider
      isInitiallyHidden={await readPersistentFlag(PAGES_PANEL_HIDDEN_COOKIE)}
    >
      {children}
    </PagesPanelMemoryProvider>
  );
}
