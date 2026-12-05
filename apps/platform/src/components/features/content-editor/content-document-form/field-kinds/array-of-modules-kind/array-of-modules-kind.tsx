'use client';

import { arrayMove } from '@dnd-kit/sortable';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import {
  ModuleSectionsField,
  type TModuleSection,
  useModuleSectionOf,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import type { TModulePickerChoice } from '@platform/components/features/content-editor/module-picker';
import { findContentFieldProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { placedOncePerPageTypes } from '@platform/utils/placed-once-per-page-types/placed-once-per-page-types';
import {
  readReferenceMemberFields,
  readReferenceMembers,
  toReferenceMemberOf,
  toReferenceSource,
} from '@platform/utils/reference-value/reference-value';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

export const ArrayOfModulesKind = ({
  path,
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const tSections = useTranslations('moduleSectionsField');
  const problemMessage = useContentProblemMessage();
  const { document, problems } = useContentDocumentForm();
  const sectionOf = useModuleSectionOf();
  const copyKey = useContentField(path)?.at.copyKey ?? '';
  const members = readReferenceMembers(value);
  const memberFields = useMemo(() => readReferenceMemberFields(field), [field]);
  const acceptedTypes = useMemo(
    () => toReferenceSource(memberFields).types,
    [memberFields],
  );

  const addMember = (choice: TModulePickerChoice) => {
    const member = toReferenceMemberOf(memberFields, choice);
    if (!member) return undefined;

    onChange([...members, member]);
    return isString(member._key) ? member._key : undefined;
  };

  const sections = members.flatMap(
    ({ _key: key, _ref: id, _type: type }): TModuleSection[] => {
      if (!isString(key) || !isString(id) || !isString(type)) {
        return [];
      }

      const problem = findContentFieldProblem(
        problems,
        [...path, { _key: key }],
        false,
      );

      return [
        sectionOf({
          key,
          id,
          type,
          problem: problem && problemMessage(copyKey, problem, document._type),
        }),
      ];
    },
  );

  return (
    <ModuleSectionsField
      path={path}
      label={copy.label}
      sections={sections}
      onMove={(from, to) => onChange(arrayMove(members, from, to))}
      remove={{
        label: tSections('remove'),
        onRemove: (key) =>
          onChange(members.filter(({ _key: memberKey }) => memberKey !== key)),
      }}
      add={{
        types: acceptedTypes,
        placedOnceTypes: placedOncePerPageTypes(memberFields, members),
        onAdd: addMember,
      }}
      isReadOnly={access.isReadOnly}
    />
  );
};
