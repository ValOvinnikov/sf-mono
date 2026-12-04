'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import {
  InPlaceDocumentsContext,
  type TInPlaceDocumentActions,
} from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorViewProps = {
  templateSections: ReactNode;
  hasTemplateHero: boolean;
  moduleUses: Record<string, number>;
  siteColorMode: TColorMode;
  inPlaceActions: TInPlaceDocumentActions;
};

export const PageEditorView = ({
  templateSections,
  hasTemplateHero,
  moduleUses,
  siteColorMode,
  inPlaceActions,
}: TPageEditorViewProps) => {
  const { document, language } = useContentDocumentForm();
  const pageTitle = useContentDocumentTitle(document, language);
  const tabs = useViewTabs();
  const [focusedModuleId, setFocusedModuleId] =
    useState<TMaybeUndefined<string>>();

  return (
    <InPlaceDocumentsContext value={inPlaceActions}>
      <ModuleSectionUsesContext value={moduleUses}>
        <ModuleSectionFocusContext value={setFocusedModuleId}>
          <ViewSplit
            tabs={tabs}
            edit={
              <PageEditorCards
                templateSections={templateSections}
                hasTemplateHero={hasTemplateHero}
              />
            }
            preview={
              <ContentPreviewPane
                documentId={document._id}
                pageTitle={pageTitle}
                siteColorMode={siteColorMode}
                focusedModuleId={focusedModuleId}
              />
            }
            isPreviewSticky={true}
          />
        </ModuleSectionFocusContext>
      </ModuleSectionUsesContext>
    </InPlaceDocumentsContext>
  );
};
