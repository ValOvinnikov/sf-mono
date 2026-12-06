'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { EditorViewSplit } from '@platform/components/features/content-editor/editor-view-split';
import {
  ModuleSectionFocusContext,
  ModuleSectionsProvider,
  type TModuleSectionsSetup,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';
import type { TPageTemplates } from './page-editor-types';

type TPageEditorViewProps = TModuleSectionsSetup & {
  guideCard?: ReactNode;
  templates: TMaybeUndefined<TPageTemplates>;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  guideCard,
  templates,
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
  const [focusedModuleId, setFocusedModuleId] =
    useState<TMaybeUndefined<string>>();

  return (
    <ModuleSectionsProvider
      moduleUses={moduleUses}
      inPlaceActions={inPlaceActions}
      pickerActions={pickerActions}
    >
      <ModuleSectionFocusContext value={setFocusedModuleId}>
        <EditorViewSplit
          edit={<PageEditorCards guideCard={guideCard} templates={templates} />}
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
        />
      </ModuleSectionFocusContext>
    </ModuleSectionsProvider>
  );
};
