'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { ModulePickerActionsContext } from '@platform/components/features/content-editor/module-picker';
import { TemplateChoiceSelect } from '@platform/components/features/content-editor/template-editor-view/components/template-choice-select/template-choice-select';
import { TemplateEditorCards } from '@platform/components/features/content-editor/template-editor-view/components/template-editor-cards/template-editor-cards';
import { TemplateKindTabs } from '@platform/components/features/content-editor/template-editor-view/components/template-kind-tabs/template-kind-tabs';
import { TemplatePreviewPane } from '@platform/components/features/content-editor/template-editor-view/components/template-preview-pane/template-preview-pane';
import type {
  TTemplateEditorActions,
  TTemplateKindTab,
  TTemplateOption,
  TTemplatePreview,
} from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useState } from 'react';

import { templateEditorViewVariants } from './template-editor-view-variants';

type TTemplateEditorViewProps = {
  kind: TTemplateType;
  tabs: readonly TTemplateKindTab[];
  templates: readonly TTemplateOption[];
  moduleUses: Record<string, number>;
  preview: TTemplatePreview;
  actions: TTemplateEditorActions;
};

export const TemplateEditorView = ({
  kind,
  tabs,
  templates,
  moduleUses,
  preview,
  actions,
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
  const current = templates.find(({ id }) => id === document._id);

  return (
    <InPlaceDocumentsContext value={actions.inPlace}>
      <ModulePickerActionsContext value={actions.picker}>
        <ModuleSectionUsesContext value={moduleUses}>
          <ModuleSectionFocusContext value={setFocusedModuleId}>
            <div className={templateEditorViewVariants()}>
              <TemplateKindTabs kind={kind} tabs={tabs} />
              <ViewSplit
                tabs={viewTabs}
                edit={
                  <TemplateEditorCards
                    kind={kind}
                    useCount={current?.useCount ?? preview.samplePages.length}
                    templateChoice={
                      hasArrayGotMultipleItems(templates) ? (
                        <TemplateChoiceSelect
                          kind={kind}
                          currentId={document._id}
                          templates={templates}
                        />
                      ) : undefined
                    }
                  />
                }
                preview={
                  <TemplatePreviewPane
                    kind={kind}
                    tenantId={tenantId}
                    preview={preview}
                    focus={{
                      moduleId: focusedModuleId,
                      keptModuleIds: sectionMembers(document).map(
                        ({ id }) => id,
                      ),
                    }}
                    savedAt={savedAt}
                  />
                }
                isPreviewSticky={true}
              />
            </div>
          </ModuleSectionFocusContext>
        </ModuleSectionUsesContext>
      </ModulePickerActionsContext>
    </InPlaceDocumentsContext>
  );
};
