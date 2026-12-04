import { formedMemberType } from '@platform/utils/content-field-at/formed-member-type';
import { getNestedFields } from '@platform/utils/content-field-kind/content-field-kind';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { isMemberSegment } from '@platform/utils/content-path/content-path';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findMemberField,
  readMembers,
  readObject,
  type TContentPath,
  type TNamedField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

export type TContentValueStep =
  { name: string; containerType?: string } | { memberKey: string };

export type TContentFieldAt = {
  field: TNamedField;
  copyKey: string;
  steps: readonly TContentValueStep[];
};

type TWalk = {
  copyKey: string;
  steps: readonly TContentValueStep[];
  value: unknown;
};

export const findMember = (value: unknown, key: string): unknown =>
  readMembers(value).find((member) => readObject(member)._key === key);

const walkFields = (
  walk: TWalk & { fields: readonly TNamedField[] },
  [segment, ...rest]: TContentPath,
): TMaybeUndefined<TContentFieldAt> => {
  const field = isString(segment)
    ? walk.fields.find((candidate) => candidate.name === segment)
    : undefined;

  if (!field) {
    return undefined;
  }

  const copyKey = contentFieldCopyKey(walk.copyKey, field.name);
  const group = getNestedFields(field);
  const steps = [
    ...walk.steps,
    { name: field.name, containerType: group?.typeName },
  ];

  if (!hasLength(rest)) {
    return { field, copyKey, steps };
  }

  const value = readObject(walk.value)[field.name];

  return group
    ? walkFields(
        {
          fields: group.fields,
          copyKey: group.typeName ?? copyKey,
          steps,
          value,
        },
        rest,
      )
    : walkMember({ field, copyKey, steps, value }, rest);
};

const walkRichTextMember = (
  walk: TWalk & { field: TNamedField },
  memberSteps: readonly TContentValueStep[],
  rest: TContentPath,
): TContentFieldAt => {
  const { field, copyKey, steps, value: member } = walk;
  const type = formedMemberType(member);
  const inner =
    type &&
    walkFields(
      {
        fields: type.fields,
        copyKey: type.name,
        steps: memberSteps,
        value: member,
      },
      rest,
    );

  return inner ?? { field, copyKey, steps };
};

const walkMember = (
  walk: TWalk & { field: TNamedField },
  [segment, ...rest]: TContentPath,
): TMaybeUndefined<TContentFieldAt> => {
  const { field, copyKey, steps, value } = walk;

  if (!segment || !isMemberSegment(segment)) {
    return undefined;
  }

  const member = findMember(value, segment._key);
  const memberSteps = [...steps, { memberKey: segment._key }];

  if (field.kind !== FIELD_KIND.ARRAY) {
    return field.kind === FIELD_KIND.RICH_TEXT && member
      ? walkRichTextMember({ ...walk, value: member }, memberSteps, rest)
      : undefined;
  }

  const memberField = findMemberField(field.of, member);
  const group = memberField && getNestedFields(memberField);

  return group
    ? walkFields(
        {
          fields: group.fields,
          copyKey:
            group.typeName ??
            contentFieldCopyKey(copyKey, memberField.name ?? ''),
          steps: memberSteps,
          value: member,
        },
        rest,
      )
    : undefined;
};

export const contentFieldAt = (
  root: { name: string; fields: readonly TNamedField[] },
  path: TContentPath,
  document: unknown,
): TMaybeUndefined<TContentFieldAt> =>
  walkFields(
    { fields: root.fields, copyKey: root.name, steps: [], value: document },
    path,
  );
