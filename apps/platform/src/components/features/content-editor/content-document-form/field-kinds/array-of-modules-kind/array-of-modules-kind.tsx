'use client';

import { arrayMove } from '@dnd-kit/sortable';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { contentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import {
  ModuleSectionsField,
  ModuleSectionUsesContext,
  type TModuleSection,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { findContentFieldProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useContext } from 'react';

export const ArrayOfModulesKind = ({
  path,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const t = useTranslations('contentModel');
  const {
    references: { documents },
    problems,
  } = useContentDocumentForm();
  const uses = useContext(ModuleSectionUsesContext);
  const copyKey = useContentField(path)?.at.copyKey ?? '';
  const members = readReferenceMembers(value);

  const sections = members.flatMap(
    ({ _key: key, _ref: id, _type: type }): TModuleSection[] => {
      if (!isString(key) || !isString(id) || !isString(type)) {
        return [];
      }

      const kindName = t(contentModelCopy.typeTitle(type));
      const problem = findContentFieldProblem(
        problems,
        [...path, { _key: key }],
        false,
      );

      return [
        {
          key,
          id,
          title: documents[id]?.title ?? kindName,
          kindName,
          useCount: uses[id] ?? 0,
          problem: problem && contentProblemMessage(t, copyKey, problem),
          status: documents[id]?.status,
        },
      ];
    },
  );

  return (
    <ModuleSectionsField
      label={copy.label}
      sections={sections}
      onMove={(from, to) => onChange(arrayMove(members, from, to))}
      onRemove={(key) =>
        onChange(members.filter(({ _key: memberKey }) => memberKey !== key))
      }
      isReadOnly={access.isReadOnly}
    />
  );
};
