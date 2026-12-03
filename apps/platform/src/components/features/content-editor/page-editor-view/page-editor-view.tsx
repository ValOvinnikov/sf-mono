'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { ModuleSectionUsesContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import { useViewTabs, ViewTabs } from '@platform/components/shared/view-tabs';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { ReactNode } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';
import { pageEditorViewVariants } from './page-editor-view-variants';

type TPageEditorViewProps = {
  templateSections: ReactNode;
  moduleUses: Record<string, number>;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  templateSections,
  moduleUses,
  siteColorMode,
}: TPageEditorViewProps) => {
  const { document, language } = useContentDocumentForm();
  const pageTitle = useContentDocumentTitle(document, language);
  const { view, tabsProps, panelProps } = useViewTabs();
  const { root, editPane, previewPane } = pageEditorViewVariants({ view });

  return (
    <ModuleSectionUsesContext value={moduleUses}>
      <div className={root()}>
        <ViewTabs {...tabsProps} />
        <div {...panelProps('edit')} className={editPane()}>
          <PageEditorCards templateSections={templateSections} />
        </div>
        <div {...panelProps('preview')} className={previewPane()}>
          <ContentPreviewPane
            documentId={document._id}
            pageTitle={pageTitle}
            siteColorMode={siteColorMode}
          />
        </div>
      </div>
    </ModuleSectionUsesContext>
  );
};
