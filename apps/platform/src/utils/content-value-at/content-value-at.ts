import type { TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import { isMemberSegment } from '@platform/utils/content-path/content-path';
import { findMember } from '@platform/utils/find-member/find-member';
import {
  readMembers,
  readObject,
  type TContentPath,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';

export const readContentValueAt = (
  document: TContentValue,
  path: TContentPath,
): unknown =>
  path.reduce<unknown>(
    (value, segment) =>
      isMemberSegment(segment)
        ? findMember(value, segment._key)
        : readObject(value)[String(segment)],
    document,
  );

const withContainerType = (
  child: unknown,
  containerType: TMaybeUndefined<string>,
): TContentValue => {
  const value = readObject(child);

  return containerType && !value._type
    ? { _type: containerType, ...value }
    : value;
};

const writeAt = (
  current: unknown,
  [step, ...rest]: readonly TContentValueStep[],
  value: unknown,
): unknown => {
  if (!step) {
    return value;
  }

  if ('memberKey' in step) {
    return readMembers(current).map((member) =>
      readObject(member)._key === step.memberKey
        ? writeAt(member, rest, value)
        : member,
    );
  }

  const container = readObject(current);
  const [next] = rest;
  const child =
    next && !('memberKey' in next)
      ? withContainerType(container[step.name], step.containerType)
      : container[step.name];

  return {
    ...container,
    [step.name]: hasLength(rest) ? writeAt(child, rest, value) : value,
  };
};

export const writeContentValueAt = (
  container: TContentValue,
  steps: readonly TContentValueStep[],
  value: unknown,
): TContentValue => readObject(writeAt(container, steps, value));
