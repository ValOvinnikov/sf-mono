import {
  readObject,
  type TContentPath,
  type TContentProblem,
  type TField,
} from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';
import { isBoolean, isNumber } from 'remeda';

import {
  CONTENT_RULE,
  FIELD_KIND,
  RULE_LEVEL,
  type TFieldKind,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

const MEMBER_TYPE_BY_KIND: Partial<Record<TFieldKind, string>> = {
  [FIELD_KIND.REFERENCE]: 'reference',
  [FIELD_KIND.IMAGE]: 'image',
  [FIELD_KIND.SLUG]: 'slug',
  [FIELD_KIND.CODE]: 'code',
  [FIELD_KIND.OBJECT]: 'object',
};

const STRING_KINDS: readonly TFieldKind[] = [
  FIELD_KIND.STRING,
  FIELD_KIND.TEXT,
  FIELD_KIND.URL,
  FIELD_KIND.DATETIME,
];

const getPrimitiveKinds = (member: unknown): readonly TFieldKind[] => {
  if (isString(member)) {
    return STRING_KINDS;
  }

  if (isNumber(member)) {
    return [FIELD_KIND.NUMBER];
  }

  return isBoolean(member) ? [FIELD_KIND.BOOLEAN] : [];
};

const getMemberType = (field: TField): TMaybeUndefined<string> =>
  field.kind === FIELD_KIND.NAMED
    ? field.type
    : (field.name ?? MEMBER_TYPE_BY_KIND[field.kind]);

export const findMemberField = (
  of: readonly TField[],
  member: unknown,
): TMaybeUndefined<TField> => {
  const { _type: type } = readObject(member);

  return isString(type)
    ? of.find((field) => getMemberType(field) === type)
    : of.find((field) => getPrimitiveKinds(member).includes(field.kind));
};

export const toUndeclaredMemberProblem = (
  member: unknown,
  path: TContentPath,
): TContentProblem => {
  const { _type: type } = readObject(member);

  return {
    path,
    level: RULE_LEVEL.ERROR,
    code: CONTENT_RULE.MEMBER_TYPE_DECLARED,
    params: { type: isString(type) ? type : typeof member },
  };
};
