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
import type { TLoadTemplateModulePages } from '@platform/server/content/load-template-module-pages-action';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import type { TColorMode } from '@shinefold/config';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useState } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';
import type { TPageTemplates } from './page-editor-types';
import {
  type TTemplateModulePagesById,
  useTemplateModulePages,
} from './use-template-module-pages';

type TPageEditorViewProps = Omit<TModuleSectionsSetup, 'moduleUses'> & {
  guideCard?: ReactNode;
  templates: TMaybeUndefined<TPageTemplates>;
  templateModulePages: TTemplateModulePagesById;
  loadTemplateModulePages: TLoadTemplateModulePages;
  siteColorMode: TColorMode;
};

export const PageEditorView = ({
  guideCard,
  templates,
  templateModulePages,
  loadTemplateModulePages,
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
  const { moduleUses, modulePages } = useTemplateModulePages(
    readReferenceId(document[TEMPLATE_FIELD]),
    templateModulePages,
    loadTemplateModulePages,
  );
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
