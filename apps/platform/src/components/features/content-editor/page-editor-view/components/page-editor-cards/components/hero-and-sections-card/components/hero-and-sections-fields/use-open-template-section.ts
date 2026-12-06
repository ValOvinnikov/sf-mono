'use client';

import {
  ensureSaved,
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import {
  ModuleSectionFocusContext,
  ModuleSectionPanelContext,
  useModuleSectionOf,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import { HERO_FIELD, MODULES_FIELD } from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';
import { useContext, useEffect } from 'react';

export const useOpenTemplateSection = () => {
  const panel = useContext(ModuleSectionPanelContext);
  const focusModule = useContext(ModuleSectionFocusContext);
  const { combined } = useEditorDraftSave();
  const {
    document,
    references: { documents },
  } = useContentDocumentForm();
  const heroField = useContentField([HERO_FIELD]);
  const modulesField = useContentField([MODULES_FIELD]);
  const sectionOf = useModuleSectionOf();
  const isViewOnly = Boolean(useViewOnlySection(document._type));
  const openKey = panel?.openKey;
  const heroId = readReferenceId(document[HERO_FIELD]);
  const members = readReferenceMembers(document[MODULES_FIELD]);
  const member = members.find(({ _key: key }) => key === openKey);
  const id = openKey === heroId ? heroId : member?._ref;
  const section =
    openKey && isString(id) && !isViewOnly
      ? sectionOf({
          key: openKey,
          id,
          type: documents[id]?.type,
          problem: undefined,
        })
      : undefined;
  const sectionId = section?.id;
  const isLost = Boolean(openKey) && !section;

  useEffect(() => {
    focusModule(sectionId);
  }, [focusModule, sectionId]);

  useEffect(() => {
    if (isLost) panel?.open(undefined);
  }, [isLost, panel]);

  const close = () => {
    panel?.open(undefined);
    focusModule(undefined);
  };

  const field = openKey === heroId ? heroField : modulesField;

  return {
    section,
    close,
    isRemovable: Boolean(field && !field.isReadOnly),
    remove: async () => {
      if (!section || !(await ensureSaved(combined))) return;
      close();
      if (field === heroField) {
        heroField?.setValue(undefined);
        return;
      }
      modulesField?.setValue(
        members.filter(({ _key: key }) => key !== section.key),
      );
    },
  };
};
