'use client';

import {
  InPlaceDocumentsContext,
  type TInPlaceDocumentActions,
} from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModulePickerActionsContext,
  type TModulePickerActions,
} from '@platform/components/features/content-editor/module-picker';
import type { IWithChildren } from '@shinefold/config/react';

import { ModuleSectionUsesContext } from './module-section-uses-context';

export type TModuleSectionsSetup = {
  moduleUses: Record<string, number>;
  inPlaceActions: TInPlaceDocumentActions;
  pickerActions: TModulePickerActions;
};

export const ModuleSectionsProvider = ({
  moduleUses,
  inPlaceActions,
  pickerActions,
  children,
}: TModuleSectionsSetup & IWithChildren) => (
  <InPlaceDocumentsContext value={inPlaceActions}>
    <ModulePickerActionsContext value={pickerActions}>
      <ModuleSectionUsesContext value={moduleUses}>
        {children}
      </ModuleSectionUsesContext>
    </ModulePickerActionsContext>
  </InPlaceDocumentsContext>
);
