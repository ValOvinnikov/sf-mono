'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import {
  ModuleSectionFocusContext,
  ModuleSectionsProvider,
  type TModuleSectionsSetup,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { TemplateEditorCards } from '@platform/components/features/content-editor/template-editor-view/components/template-editor-cards/template-editor-cards';
import { TemplatePreviewPane } from '@platform/components/features/content-editor/template-editor-view/components/template-preview-pane/template-preview-pane';
import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TColorMode } from '@shinefold/config';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

type TTemplateEditorViewProps = {
  kind: TTemplateType;
  pages: readonly TTemplatePage[];
  siteColorMode: TColorMode;
  sections: TModuleSectionsSetup;
};

export const TemplateEditorView = ({
  kind,
  pages,
  siteColorMode,
  sections,
}: TTemplateEditorViewProps) => {
  const {
    document,
    references: { tenantId },
  } = useContentDocumentForm();
  const {
    combined: { savedAt },
  } = useEditorDraftSave();
  const viewTabs = useViewTabs();
  const [focusedModuleId, setFocusedModuleId] =
    useState<TMaybeUndefined<string>>();

  return (
    <ModuleSectionsProvider {...sections}>
      <ModuleSectionFocusContext value={setFocusedModuleId}>
        <ViewSplit
          tabs={viewTabs}
          edit={<TemplateEditorCards kind={kind} pages={pages} />}
          preview={
            <TemplatePreviewPane
              kind={kind}
              tenantId={tenantId}
              pages={pages}
              siteColorMode={siteColorMode}
              focus={{
                moduleId: focusedModuleId,
                keptModuleIds: sectionMembers(document).map(({ id }) => id),
              }}
              savedAt={savedAt}
            />
          }
          isPreviewSticky={true}
        />
      </ModuleSectionFocusContext>
    </ModuleSectionsProvider>
  );
};
