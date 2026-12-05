'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import {
  InPlaceDocumentsContext,
  type TInPlaceDocumentActions,
} from '@platform/components/features/content-editor/fields/in-place-document';
import {
  MenuLinksContext,
  useMenuLinksState,
} from '@platform/components/features/content-editor/fields/menu-links';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { NAVIGATION_PREVIEW_DOCUMENT_ID } from '@platform/constants/content-editor';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import type { TMenuLinks } from '@platform/utils/menu-items/menu-link-row';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';

import { NavigationEditorCards } from './components/navigation-editor-cards/navigation-editor-cards';

type TNavigationEditorViewProps = {
  menuLinks: TMenuLinks;
  createLink: () => Promise<TNewContentDocumentResult>;
  inPlaceActions: TInPlaceDocumentActions;
  siteColorMode: TColorMode;
};

export const NavigationEditorView = ({
  menuLinks,
  createLink,
  inPlaceActions,
  siteColorMode,
}: TNavigationEditorViewProps) => {
  const {
    document,
    language,
    references: { tenantId },
  } = useContentDocumentForm();
  const {
    combined: { savedAt },
  } = useEditorDraftSave();
  const title = useContentDocumentTitle(document, language);
  const tabs = useViewTabs();
  const menuLinksActions = useMenuLinksState(menuLinks, createLink);

  return (
    <InPlaceDocumentsContext value={inPlaceActions}>
      <MenuLinksContext value={menuLinksActions}>
        <ViewSplit
          tabs={tabs}
          edit={<NavigationEditorCards />}
          preview={
            <ContentPreviewPane
              tenantId={tenantId}
              documentId={NAVIGATION_PREVIEW_DOCUMENT_ID}
              pageTitle={title}
              siteColorMode={siteColorMode}
              savedAt={savedAt}
            />
          }
          isPreviewSticky={true}
        />
      </MenuLinksContext>
    </InPlaceDocumentsContext>
  );
};
