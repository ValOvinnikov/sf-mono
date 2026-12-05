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
import { PagesPanel } from '@platform/components/features/content-editor/pages-panel';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorPagesPanel = {
  top: TPageTreeRow;
  target: TPageTreeTarget;
};

type TPageEditorViewProps = TModuleSectionsSetup & {
  pagesPanel?: TPageEditorPagesPanel;
  guideCard?: ReactNode;
  templateSections: ReactNode;
  hasTemplateHero: boolean;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  pagesPanel,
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

  const split = (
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
  );

  return (
    <ModuleSectionsProvider
      moduleUses={moduleUses}
      inPlaceActions={inPlaceActions}
      pickerActions={pickerActions}
    >
      <ModuleSectionFocusContext value={setFocusedModuleId}>
        {pagesPanel ? (
          <PagesPanel {...pagesPanel} openId={document._id}>
            {split}
          </PagesPanel>
        ) : (
          split
        )}
      </ModuleSectionFocusContext>
    </ModuleSectionsProvider>
  );
};
