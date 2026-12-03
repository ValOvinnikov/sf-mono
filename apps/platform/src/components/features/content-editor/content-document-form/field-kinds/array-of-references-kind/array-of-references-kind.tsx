'use client';

import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import {
  isReferenceField,
  readReferenceMembers,
  toChosenReferences,
  toReferenceMember,
  toReferenceSource,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/reference-value';
import { ReferenceListField } from '@platform/components/features/content-editor/fields/reference-list-field';
import { FIELD_KIND } from '@shinefold/config/constants';

export const ArrayOfReferencesKind = ({
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const memberFields =
    field.kind === FIELD_KIND.ARRAY ? field.of.filter(isReferenceField) : [];
  const members = readReferenceMembers(value);

  return (
    <ReferenceListField
      source={toReferenceSource(memberFields)}
      chosen={toChosenReferences(members)}
      onAdd={({ id, type }) => {
        const memberField = memberFields.find(({ to }) => to.includes(type));

        if (memberField) {
          onChange([...members, toReferenceMember(id, memberField)]);
        }
      }}
      onRemove={(key) =>
        onChange(members.filter(({ _key: memberKey }) => memberKey !== key))
      }
      copy={copy}
      access={access}
    />
  );
};
