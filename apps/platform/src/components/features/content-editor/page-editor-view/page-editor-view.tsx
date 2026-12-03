'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { ModuleSectionUsesContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { ReactNode } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorViewProps = {
  guideCard?: ReactNode;
  templateSections: ReactNode;
  moduleUses: Record<string, number>;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  guideCard,
  templateSections,
  moduleUses,
  siteColorMode,
}: TPageEditorViewProps) => {
  const {
    document,
    language,
    references: { tenantId },
    draftSave: { savedAt },
  } = useContentDocumentForm();
  const pageTitle = useContentDocumentTitle(document, language);
  const tabs = useViewTabs();

  return (
    <ModuleSectionUsesContext value={moduleUses}>
      <ViewSplit
        tabs={tabs}
        edit={
          <PageEditorCards
            guideCard={guideCard}
            templateSections={templateSections}
          />
        }
        preview={
          <ContentPreviewPane
            tenantId={tenantId}
            documentId={document._id}
            pageTitle={pageTitle}
            siteColorMode={siteColorMode}
            savedAt={savedAt}
          />
        }
        isPreviewSticky={true}
      />
    </ModuleSectionUsesContext>
  );
};
