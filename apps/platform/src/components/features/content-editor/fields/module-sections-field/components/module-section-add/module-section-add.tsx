'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ListAdd } from '@platform/components/features/content-editor/fields/sortable-list-field';
import {
  ModulePicker,
  ModulePickerActionsContext,
  type TModulePickerChoice,
} from '@platform/components/features/content-editor/module-picker';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import { useContext, useState } from 'react';

export type TModuleSectionAddProps = {
  types: readonly string[];
  excludedIds: ReadonlySet<string>;
  placedOnceTypes: ReadonlySet<string>;
  onAdd: (choice: TModulePickerChoice) => void;
};

export const ModuleSectionAdd = ({
  types,
  excludedIds,
  placedOnceTypes,
  onAdd,
}: TModuleSectionAddProps) => {
  const t = useTranslations('moduleSectionsField');
  const pickerActions = useContext(ModulePickerActionsContext);
  const { document, language, context, rememberReferences } =
    useContentDocumentForm();
  const pageTitle = useContentDocumentTitle(document, language);
  const [isOpen, setIsOpen] = useState(false);

  if (!pickerActions) {
    return null;
  }

  return (
    <>
      <ListAdd
        label={t('add')}
        options={[{ type: MODULES_FIELD, name: t('add') }]}
        onAdd={() => setIsOpen(true)}
        lockReason={undefined}
        isLink={false}
      />
      <ModulePicker
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        acceptedTypes={types}
        library={{ excludedIds }}
        scope={{ context, pageTitle, placedOnceTypes, rememberReferences }}
        onAdd={onAdd}
      />
    </>
  );
};
