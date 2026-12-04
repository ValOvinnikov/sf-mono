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
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import {
  ModulePickerActionsContext,
  type TModulePickerActions,
} from '@platform/components/features/content-editor/module-picker';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorViewProps = {
  guideCard?: ReactNode;
  templateSections: ReactNode;
  hasTemplateHero: boolean;
  moduleUses: Record<string, number>;
  siteColorMode: TColorMode;
  inPlaceActions: TInPlaceDocumentActions;
  pickerActions: TModulePickerActions;
};

export const PageEditorView = ({
  guideCard,
  templateSections,
  hasTemplateHero,
  moduleUses,
  siteColorMode,
  inPlaceActions,
  pickerActions,
}: TPageEditorViewProps) => {
  const {
    document,
    language,
    references: { tenantId },
  } = useContentDocumentForm();
  const {
    combined: { savedAt },
  } = useEditorDraftSave();
  const pageTitle = useContentDocumentTitle(document, language);
  const tabs = useViewTabs();
  const [focusedModuleId, setFocusedModuleId] =
    useState<TMaybeUndefined<string>>();

  return (
    <InPlaceDocumentsContext value={inPlaceActions}>
      <ModulePickerActionsContext value={pickerActions}>
        <ModuleSectionUsesContext value={moduleUses}>
          <ModuleSectionFocusContext value={setFocusedModuleId}>
            <ViewSplit
              tabs={tabs}
              edit={
                <PageEditorCards
                  guideCard={guideCard}
                  templateSections={templateSections}
                  hasTemplateHero={hasTemplateHero}
                />
              }
              preview={
                <ContentPreviewPane
                  tenantId={tenantId}
                  documentId={document._id}
                  pageTitle={pageTitle}
                  siteColorMode={siteColorMode}
                  focus={{ moduleId: focusedModuleId }}
                  savedAt={savedAt}
                />
              }
              isPreviewSticky={true}
            />
          </ModuleSectionFocusContext>
        </ModuleSectionUsesContext>
      </ModulePickerActionsContext>
    </InPlaceDocumentsContext>
  );
};
