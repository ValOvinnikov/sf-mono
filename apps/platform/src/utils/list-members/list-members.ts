import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  FIELD_KIND,
} from '@shinefold/config/constants';
import {
  buildNewDocument,
  findContentType,
  type TContentModelContext,
  type TContentValue,
  type TField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

export type TListMemberType = {
  field: TField;
  type: string;
  typeName: TMaybeUndefined<string>;
};

const toMemberType = (field: TField): TMaybeUndefined<TListMemberType> => {
  const group = getGroupFields(field);
  const type = field.kind === FIELD_KIND.NAMED ? field.type : field.name;

  return group && type ? { field, type, typeName: group.typeName } : undefined;
};

export const listMemberTypes = (
  field: TField,
): TMaybeUndefined<readonly TListMemberType[]> => {
  if (field.kind !== FIELD_KIND.ARRAY) {
    return undefined;
  }

  const types = field.of.map(toMemberType);

  return types.every(isDefined) ? types : undefined;
};

export const buildListMember = (
  { field, type }: TListMemberType,
  context: TContentModelContext,
): TContentValue => {
  const fields = getGroupFields(field)?.fields ?? [];

  return {
    ...buildNewDocument(
      { kind: CONTENT_TYPE_KIND.OBJECT, name: type, fields },
      context,
      findContentType,
    ),
    _key: crypto.randomUUID(),
  };
};

export const readMaxMembers = (field: TField): TMaybeUndefined<number> => {
  const max = field.rules?.find(
    (description) =>
      'limit' in description && description.code === CONTENT_RULE.MAX,
  );

  return max && 'limit' in max ? max.limit : undefined;
};

export const readOnceMemberTypes = (field: TField): string[] =>
  (field.rules ?? []).flatMap((description) => {
    const type =
      'params' in description &&
      description.code === CONTENT_RULE.ARRAY_TYPE_AT_MOST_ONCE
        ? description.params?.type
        : undefined;

    return isString(type) ? [type] : [];
  });
