'use client';

import { useContentFieldAssist } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-assist-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { ReferenceListField } from '@platform/components/features/content-editor/fields/reference-list-field';
import {
  readReferenceMemberFields,
  readReferenceMembers,
  toChosenReferences,
  toReferenceMemberOf,
  toReferenceSource,
} from '@platform/utils/reference-value/reference-value';

export const ArrayOfReferencesKind = ({
  path,
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const memberFields = readReferenceMemberFields(field);
  const members = readReferenceMembers(value);
  const assist = useContentFieldAssist(path);

  return (
    <ReferenceListField
      source={toReferenceSource(memberFields)}
      chosen={toChosenReferences(members)}
      onAdd={(choice) => {
        const member = toReferenceMemberOf(memberFields, choice);
        if (member) onChange([...members, member]);
      }}
      onRemove={(key) =>
        onChange(members.filter(({ _key: memberKey }) => memberKey !== key))
      }
      copy={copy}
      access={access}
      assist={assist}
    />
  );
};
