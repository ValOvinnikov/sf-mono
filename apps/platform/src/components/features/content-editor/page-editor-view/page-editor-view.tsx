'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import {
  ModuleSectionFocusContext,
  ModuleSectionsProvider,
  type TModuleSectionsSetup,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';
import type { TModulePages, TPageTemplates } from './page-editor-types';

type TPageEditorViewProps = TModuleSectionsSetup & {
  guideCard?: ReactNode;
  templates: TMaybeUndefined<TPageTemplates>;
  modulePages: TModulePages;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  guideCard,
  templates,
  moduleUses,
  modulePages,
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
    <ModuleSectionsProvider
      moduleUses={moduleUses}
      inPlaceActions={inPlaceActions}
      pickerActions={pickerActions}
    >
      <ModuleSectionFocusContext value={setFocusedModuleId}>
        <ViewSplit
          tabs={tabs}
          edit={
            <PageEditorCards
              guideCard={guideCard}
              templates={templates}
              modulePages={modulePages}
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
    </ModuleSectionsProvider>
  );
};
