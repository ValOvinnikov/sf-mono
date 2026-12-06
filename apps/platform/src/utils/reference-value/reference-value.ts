import type { TChosenReference } from '@platform/components/features/content-editor/fields/reference-list-field';
import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import type { TReferenceSource } from '@platform/utils/reference-candidate/reference-candidate';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  readObject,
  type TContentValue,
  type TField,
  type TFieldOf,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { unique } from 'remeda';

export type TReferenceField = TFieldOf<typeof FIELD_KIND.REFERENCE>;

export const isReferenceField = (field: TField): field is TReferenceField =>
  field.kind === FIELD_KIND.REFERENCE;

export const readReferenceId = (value: unknown): TMaybeUndefined<string> => {
  const { _ref: ref } = readObject(value);

  return isString(ref) ? ref : undefined;
};

export const toReferenceValue = (
  id: string,
  { isWeak }: TReferenceField,
): TContentValue => ({
  _type: SANITY_BUILT_IN_TYPE.REFERENCE,
  _ref: id,
  ...(isWeak && { _weak: true }),
});

export const toReference = (id: string): TContentValue => ({
  _type: SANITY_BUILT_IN_TYPE.REFERENCE,
  _ref: id,
});

export const toReferenceSource = (
  fields: readonly TReferenceField[],
): TReferenceSource => ({
  types: unique(fields.flatMap(({ to }) => to)),
  filter: fields.find(({ filter }) => filter)?.filter,
});

export const readReferenceMembers = (value: unknown): TContentValue[] =>
  Array.isArray(value) ? value.filter(isPlainObject) : [];

export const toChosenReferences = (
  members: readonly TContentValue[],
): TChosenReference[] =>
  members.flatMap(({ _key: key, _ref: id }) =>
    isString(key) && isString(id) ? [{ key, id }] : [],
  );

const toReferenceMember = (
  id: string,
  memberField: TReferenceField,
): TContentValue => ({
  ...toReferenceValue(id, memberField),
  _key: crypto.randomUUID(),
  _type: memberField.name ?? SANITY_BUILT_IN_TYPE.REFERENCE,
});

export const readReferenceMemberFields = (field: TField): TReferenceField[] =>
  field.kind === FIELD_KIND.ARRAY ? field.of.filter(isReferenceField) : [];

export const toReferenceMemberOf = (
  memberFields: readonly TReferenceField[],
  { id, type }: { id: string; type: string },
): TMaybeUndefined<TContentValue> => {
  const memberField = memberFields.find(({ to }) => to.includes(type));

  return memberField && toReferenceMember(id, memberField);
};

export const withReferenceMember = (
  members: readonly TContentValue[],
  memberFields: readonly TReferenceField[],
  candidate: { id: string; type: string },
): TMaybeUndefined<TContentValue[]> => {
  const member = toReferenceMemberOf(memberFields, candidate);

  return member && [...members, member];
};
