'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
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
import { TemplateChoiceSelect } from '@platform/components/features/content-editor/template-editor-view/components/template-choice-select/template-choice-select';
import { TemplateEditorCards } from '@platform/components/features/content-editor/template-editor-view/components/template-editor-cards/template-editor-cards';
import { TemplateKindTabs } from '@platform/components/features/content-editor/template-editor-view/components/template-kind-tabs/template-kind-tabs';
import { TemplatePreviewPane } from '@platform/components/features/content-editor/template-editor-view/components/template-preview-pane/template-preview-pane';
import type {
  TTemplateKindTab,
  TTemplateOption,
  TTemplateSamplePage,
} from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { ViewSplit } from '@platform/components/shared/view-split';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useState } from 'react';

import { templateEditorViewVariants } from './template-editor-view-variants';

type TTemplateEditorViewProps = {
  kind: TTemplateKindType;
  tabs: readonly TTemplateKindTab[];
  templates: readonly TTemplateOption[];
  samplePages: readonly TTemplateSamplePage[];
  moduleUses: Record<string, number>;
  siteColorMode: TColorMode;
  inPlaceActions: TInPlaceDocumentActions;
  pickerActions: TModulePickerActions;
};

export const TemplateEditorView = ({
  kind,
  tabs,
  templates,
  samplePages,
  moduleUses,
  siteColorMode,
  inPlaceActions,
  pickerActions,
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
    <InPlaceDocumentsContext value={inPlaceActions}>
      <ModulePickerActionsContext value={pickerActions}>
        <ModuleSectionUsesContext value={moduleUses}>
          <ModuleSectionFocusContext value={setFocusedModuleId}>
            <div className={templateEditorViewVariants()}>
              <TemplateKindTabs kind={kind} tabs={tabs} />
              <ViewSplit
                tabs={viewTabs}
                edit={
                  <TemplateEditorCards
                    kind={kind}
                    useCount={current?.useCount ?? samplePages.length}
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
                    samplePages={samplePages}
                    siteColorMode={siteColorMode}
                    focusedModuleId={focusedModuleId}
                    keptModuleIds={sectionMembers(document).map(({ id }) => id)}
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
